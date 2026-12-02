"use client";

import { playlistTracksEndpoint, togglePlaylistTrackEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { BasicTrackData } from "@/types/track/track";
import type { PlaylistTrackPage } from "@/types/playlist/playlist";
import { useContext, useEffect, useRef, useState } from "react";
import { MinusCircle } from "phosphor-react";
import TrackCard from "../track/trackCard";
import { DropdownMenuItem } from "../ui/dropdown-menu";
import { Spinner } from "../ui/spinner";

const tracksTexts = {
  loadError: "Unable to load this playlist's tracks.",
  loadMoreError: "Unable to load more tracks.",
  empty: "This playlist has no tracks yet.",
};

async function fetchPlaylistTracksPage(playlistId: number, lastId?: number) {
  const response = await fetch(playlistTracksEndpoint(playlistId, lastId), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as PlaylistTrackPage;
}

function PlaylistTracks({ playlistId, isOwner }: { playlistId: number; isOwner: boolean }) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [tracks, setTracks] = useState<BasicTrackData[]>([]);
  const [lastId, setLastId] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endOfListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchPlaylistTracksPage(playlistId);
        setTracks(data.tracks);
        setLastId(data.lastId);
        setHasMore(data.tracks.length > 0);
      } catch {
        setError(tracksTexts.loadError);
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
          const data = await fetchPlaylistTracksPage(playlistId, lastId ?? undefined);
          setTracks(currentTracks => [...currentTracks, ...data.tracks]);
          setLastId(data.lastId);
          setHasMore(data.tracks.length > 0);
          setError(null);
        } catch {
          setError(tracksTexts.loadMoreError);
        } finally {
          setIsLoadingNextPage(false);
        }
      })();
    });
    observer.observe(endOfList);
    return () => observer.disconnect();
  }, [isLoading, isLoadingNextPage, hasMore, lastId, playlistId]);

  const removeTrack = (trackId: number) => {
    setTracks(currentTracks => currentTracks.filter(item => item.id !== trackId));
  };

  const handleRemoveFromPlaylist = async (item: BasicTrackData) => {
    const response = await userContext.protectedFetch(togglePlaylistTrackEndpoint(playlistId), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackId: item.id }),
    });
    toastContext.show({
      title: isRequestError(response) ? "Failed to remove from playlist" : "Removed from playlist",
      type: isRequestError(response) ? "error" : "success",
    });
    if (!isRequestError(response)) {
      removeTrack(item.id);
    }
  };

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-8" /></div>;
  }

  return (
    <div className="flex flex-col">
      {error && <p className="text-sm text-destructive">{error}</p>}
      {tracks.length === 0 && !error ? (
        <p className="text-sm text-foreground">{tracksTexts.empty}</p>
      ) : (
        <>
          <div className="flex flex-col divide-y">
            {tracks.map(item => (
              <TrackCard
                key={item.id}
                track={item}
                playlistId={playlistId}
                onDeleted={() => removeTrack(item.id)}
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

export default PlaylistTracks;
