"use client";

import { playlistMusicEndpoint, togglePlaylistMusicEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { PlaylistMusicEntry } from "@/types/playlist/playlist";
import { useContext, useEffect, useRef, useState } from "react";
import { MinusCircle } from "phosphor-react";
import MusicCard from "../music/musicCard";
import { DropdownMenuItem } from "../ui/dropdown-menu";
import { Spinner } from "../ui/spinner";

const musicTexts = {
  loadError: "Unable to load this playlist's music.",
  loadMoreError: "Unable to load more music.",
  empty: "This playlist has no music yet.",
};

async function fetchPlaylistMusicPage(playlistId: number, lastId?: number) {
  const response = await fetch(playlistMusicEndpoint(playlistId, lastId), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as PlaylistMusicEntry[];
}

function PlaylistMusic({ playlistId, isOwner }: { playlistId: number; isOwner: boolean }) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [music, setMusic] = useState<PlaylistMusicEntry[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endOfListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchPlaylistMusicPage(playlistId);
        setMusic(data);
        setHasMore(data.length > 0);
      } catch {
        setError(musicTexts.loadError);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [playlistId]);

  useEffect(() => {
    const endOfList = endOfListRef.current;
    if (!endOfList) {
      return;
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || isLoading || isLoadingNextPage || !hasMore) {
        return;
      }

      (async () => {
        setIsLoadingNextPage(true);
        try {
          const data = await fetchPlaylistMusicPage(playlistId, music.at(-1)?.playlistMusicId);
          setMusic(currentMusic => [...currentMusic, ...data]);
          setHasMore(data.length > 0);
          setError(null);
        } catch {
          setError(musicTexts.loadMoreError);
        } finally {
          setIsLoadingNextPage(false);
        }
      })();
    });
    observer.observe(endOfList);
    return () => observer.disconnect();
  }, [isLoading, isLoadingNextPage, hasMore, music, playlistId]);

  const removeMusic = (playlistMusicId: number) => {
    setMusic(currentMusic => currentMusic.filter(item => item.playlistMusicId !== playlistMusicId));
  };

  const handleRemoveFromPlaylist = async (item: PlaylistMusicEntry) => {
    const response = await userContext.protectedFetch(togglePlaylistMusicEndpoint(playlistId), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ musicId: item.musicId }),
    });
    toastContext.show({
      title: isRequestError(response) ? "Failed to remove from playlist" : "Removed from playlist",
      type: isRequestError(response) ? "error" : "success",
    });
    if (!isRequestError(response)) {
      removeMusic(item.playlistMusicId);
    }
  };

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-8" /></div>;
  }

  return (
    <div className="flex flex-col">
      {error && <p className="text-sm text-destructive">{error}</p>}
      {music.length === 0 && !error ? (
        <p className="text-sm text-foreground">{musicTexts.empty}</p>
      ) : (
        <>
          <div className="flex flex-col divide-y">
            {music.map(item => (
              <MusicCard
                key={item.playlistMusicId}
                music={{ ...item, id: item.musicId }}
                onDeleted={() => removeMusic(item.playlistMusicId)}
                menuItems={isOwner && (
                  <DropdownMenuItem variant="destructive" onClick={() => handleRemoveFromPlaylist(item)}>
                    <MinusCircle />
                    Remove from playlist
                  </DropdownMenuItem>
                )}
              />
            ))}
          </div>
          <div ref={endOfListRef} className="flex min-h-8 w-full justify-center">
            {isLoadingNextPage && <Spinner className="size-8" />}
          </div>
        </>
      )}
    </div>
  );
}

export default PlaylistMusic;
