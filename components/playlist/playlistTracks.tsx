"use client";

import { playlistTracksEndpoint, togglePlaylistTrackEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { useCursorList } from "@/hooks/use-cursor-list";
import { isRequestError } from "@/lib/error";
import { fetchPage, getPageSize } from "@/lib/pagination";
import type { BasicTrackData } from "@/types/track/track";
import type { PlaylistTrackPage } from "@/types/playlist/playlist";
import { useCallback, useContext } from "react";
import { MinusCircle } from "phosphor-react";
import EmptyState from "../emptyState";
import TrackCard from "../track/trackCard";
import { DropdownMenuItem } from "../ui/dropdown-menu";
import { Spinner } from "../ui/spinner";

const tracksTexts = {
  loadError: "Unable to load this playlist's tracks.",
  loadMoreError: "Unable to load more tracks.",
  empty: "This playlist has no tracks yet.",
};

function PlaylistTracks({ playlistId, isOwner }: { playlistId: number; isOwner: boolean }) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const fetchTracks = useCallback(async (lastId?: number) => {
    const page = await fetchPage<PlaylistTrackPage>(
      playlistTracksEndpoint(playlistId),
      { limit: getPageSize(), lastId },
    );
    return page && { items: page.tracks, cursor: page.lastId };
  }, [playlistId]);
  const {
    items: tracks,
    setItems: setTracks,
    isLoading,
    isLoadingNextPage,
    hasError,
    isEmpty,
    endOfListRef,
  } = useCursorList(fetchTracks);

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
      {hasError && (
        <p className="text-sm text-destructive">
          {tracks.length === 0 ? tracksTexts.loadError : tracksTexts.loadMoreError}
        </p>
      )}
      {isEmpty ? (
        <EmptyState label={tracksTexts.empty} />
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
