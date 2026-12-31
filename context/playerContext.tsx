"use client";

import type Hls from "hls.js";
import { BasicTrackData } from "@/types/track/track";
import { PlaylistTrackPage } from "@/types/playlist/playlist";
import React, { createContext, useContext, useEffect, useEffectEvent, useRef, useState } from "react";
import { ToastContext } from "./toastContext";
import { playlistTracksEndpoint, requestPlaylistPlayEndpoint, requestTrackPlayEndpoint } from "@/constants/api";
import { isRequestError } from "@/lib/error";
import { fetchPage, getPageSize } from "@/lib/pagination";

export interface IPlayerContext {
  currentTrack: BasicTrackData | null;
  currentPlaylistId: number | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  hasNextTrack: boolean;
  hasPreviousTrack: boolean;
  nextTrack: BasicTrackData | null;
  previousTrack: BasicTrackData | null;
  playTrack: (track: BasicTrackData) => Promise<void>;
  playPlaylist: (playlistId: number, startTrackId?: number) => Promise<void>;
  pauseTrack: () => void;
  resumeTrack: () => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  playNextTrack: () => Promise<void>;
  playPreviousTrack: () => Promise<void>;
  stopPlayer: () => void;
}

export const PlayerContext = createContext<IPlayerContext>({
  currentTrack: null,
  currentPlaylistId: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  hasNextTrack: false,
  hasPreviousTrack: false,
  nextTrack: null,
  previousTrack: null,
  playTrack: () => {
    throw new Error("Function not implemented.");
  },
  playPlaylist: () => {
    throw new Error("Function not implemented.");
  },
  pauseTrack: () => {
    throw new Error("Function not implemented.");
  },
  resumeTrack: () => {
    throw new Error("Function not implemented.");
  },
  togglePlay: () => {
    throw new Error("Function not implemented.");
  },
  seek: () => {
    throw new Error("Function not implemented.");
  },
  playNextTrack: () => {
    throw new Error("Function not implemented.");
  },
  playPreviousTrack: () => {
    throw new Error("Function not implemented.");
  },
  stopPlayer: () => {
    throw new Error("Function not implemented.");
  },
});

async function fetchPlayableTracks(
  playlistId: number,
  lastId: number | null,
  isEnough: (tracks: BasicTrackData[]) => boolean,
) {
  const tracks: BasicTrackData[] = [];
  let nextLastId = lastId;
  do {
    const page = await fetchPage<PlaylistTrackPage>(
      playlistTracksEndpoint(playlistId),
      { limit: getPageSize(), lastId: nextLastId },
    );
    if (page === null) {
      return null;
    }
    tracks.push(...page.tracks.filter(item => item.uploadStatus === "uploaded"));
    nextLastId = page.lastId;
  } while (!isEnough(tracks) && nextLastId !== null);
  return { tracks, lastId: nextLastId };
}

export function PlayerContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const toastContext = useContext(ToastContext);
  const audioRef = useRef<HTMLAudioElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const loadIdRef = useRef(0);
  const [currentTrack, setCurrentTrack] = useState<BasicTrackData | null>(null);
  const [currentPlaylistId, setCurrentPlaylistId] = useState<number | null>(null);
  const [queue, setQueue] = useState<BasicTrackData[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [queueLastId, setQueueLastId] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const hasNextTrack = queueIndex + 1 < queue.length || (currentPlaylistId !== null && queueLastId !== null);
  const hasPreviousTrack = queueIndex > 0;
  const nextTrack = queue[queueIndex + 1] ?? null;
  const previousTrack = queue[queueIndex - 1] ?? null;

  const destroyHls = () => {
    hlsRef.current?.destroy();
    hlsRef.current = null;

    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    const loadIds = loadIdRef;
    const hlsInstance = hlsRef;
    if (!audio) {
      return;
    }

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onDurationChange = () => {
      if (Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onPause);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("durationchange", onDurationChange);

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onPause);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("durationchange", onDurationChange);
      loadIds.current++;
      hlsInstance.current?.destroy();
      hlsInstance.current = null;
    };
  }, []);

  const loadTrack = async (track: BasicTrackData) => {
    const loadId = ++loadIdRef.current;
    const isStale = () => loadId !== loadIdRef.current;

    destroyHls();
    setCurrentTime(0);
    setDuration(track.durationSeconds ?? 0);

    const audioElement = audioRef.current;
    if (!audioElement) {
      return;
    }

    const { default: Hls } = await import("hls.js");
    if (isStale()) {
      return;
    }

    if (!Hls.isSupported()) {
      toastContext.show({
        title: "HLS is not supported",
        type: "error",
      });
      return;
    }

    const res = await fetch(requestTrackPlayEndpoint(track.id), {
      method: "POST",
      credentials: "include",
    });
    if (isStale()) {
      return;
    }

    if (isRequestError(res)) {
      toastContext.show({
        title: "Failed to request track play",
        type: "error",
      });
      return;
    }

    const hlsId: string = await res.json();
    if (isStale()) {
      return;
    }

    const hls = new Hls({
      startLevel: -1,
      abrEwmaDefaultEstimate: 160_000,
      maxBufferLength: 20,
      maxMaxBufferLength: 20,
      maxBufferSize: 0,
      backBufferLength: 30,
    });
    hlsRef.current = hls;

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      audioElement.play().catch((err) => {
        console.error("play() rejected:", err);
      });
    });

    hls.on(Hls.Events.ERROR, (_, data) => {
      if (!data.fatal) {
        return;
      }

      if (data.type === Hls.ErrorTypes.NETWORK_ERROR && data.response?.code !== 403) {
        hls.startLoad();
      } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
        hls.recoverMediaError();
      } else {
        console.error({ errorData: data });
        toastContext.show({ title: "Playback failed", type: "error" });
        destroyHls();
      }
    });

    hls.attachMedia(audioElement);
    hls.loadSource(`${process.env.NEXT_PUBLIC_EXTERNAL_ASSETS_URL}/${hlsId}`);

    setCurrentTrack({ ...track });
  };

  const playTrack = async (track: BasicTrackData) => {
    setQueue([track]);
    setQueueIndex(0);
    setQueueLastId(null);
    setCurrentPlaylistId(null);
    await loadTrack(track);
  };

  const playPlaylist = async (playlistId: number, startTrackId?: number) => {
    const loadId = ++loadIdRef.current;
    const isStartTrack = (item: BasicTrackData) => startTrackId === undefined || item.id === startTrackId;

    const result = await fetchPlayableTracks(playlistId, null, tracks => tracks.some(isStartTrack));
    if (loadId !== loadIdRef.current) {
      return;
    }
    if (result === null) {
      toastContext.show({
        title: "Failed to play playlist",
        type: "error",
      });
      return;
    }

    const startIndex = result.tracks.findIndex(isStartTrack);
    if (startIndex === -1) {
      toastContext.show({
        title: "This playlist has no tracks to play",
        type: "error",
      });
      return;
    }

    setQueue(result.tracks);
    setQueueIndex(startIndex);
    setQueueLastId(result.lastId);
    setCurrentPlaylistId(playlistId);
    if (startTrackId === undefined) {
      void fetch(
        requestPlaylistPlayEndpoint(playlistId),
        {
          method: "POST",
          credentials: "include",
        },
      ).catch(() => {});
    }
    await loadTrack(result.tracks[startIndex]);
  };

  const pauseTrack = () => {
    audioRef.current?.pause();
  };

  const resumeTrack = () => {
    if (!hlsRef.current) {
      return;
    }

    audioRef.current?.play().catch((err) => {
      console.error("play() rejected:", err);
    });
  };

  const togglePlay = () => {
    if (audioRef.current?.paused) {
      resumeTrack();
    } else {
      pauseTrack();
    }
  };

  const seek = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !hlsRef.current) {
      return;
    }

    const target = Math.min(Math.max(seconds, 0), duration);
    audio.currentTime = target;
    setCurrentTime(target);
  };

  const playNextTrack = async () => {
    if (queueIndex + 1 < queue.length) {
      setQueueIndex(queueIndex + 1);
      await loadTrack(queue[queueIndex + 1]);
      return;
    }

    if (currentPlaylistId === null || queueLastId === null) {
      return;
    }

    const loadId = ++loadIdRef.current;
    const result = await fetchPlayableTracks(currentPlaylistId, queueLastId, tracks => tracks.length > 0);
    if (loadId !== loadIdRef.current) {
      return;
    }
    if (result === null) {
      toastContext.show({
        title: "Failed to load the next track",
        type: "error",
      });
      return;
    }

    setQueueLastId(result.lastId);
    if (result.tracks.length === 0) {
      return;
    }

    setQueue([...queue, ...result.tracks]);
    setQueueIndex(queue.length);
    await loadTrack(result.tracks[0]);
  };

  const playPreviousTrack = async () => {
    if (queueIndex === 0) {
      return;
    }

    setQueueIndex(queueIndex - 1);
    await loadTrack(queue[queueIndex - 1]);
  };

  const stopPlayer = () => {
    loadIdRef.current++;
    destroyHls();
    setCurrentTrack(null);
    setCurrentPlaylistId(null);
    setQueue([]);
    setQueueIndex(0);
    setQueueLastId(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  };

  const onTrackEnded = useEffectEvent(() => {
    void playNextTrack();
  });

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    const onEnded = () => onTrackEnded();
    audio.addEventListener("ended", onEnded);
    return () => audio.removeEventListener("ended", onEnded);
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        currentPlaylistId,
        isPlaying,
        currentTime,
        duration,
        hasNextTrack,
        hasPreviousTrack,
        nextTrack,
        previousTrack,
        playTrack,
        playPlaylist,
        pauseTrack,
        resumeTrack,
        togglePlay,
        seek,
        playNextTrack,
        playPreviousTrack,
        stopPlayer,
      }}
    >
      {children}

      <audio ref={audioRef} id="audio-player" className="hidden" />
    </PlayerContext.Provider>
  );
}
