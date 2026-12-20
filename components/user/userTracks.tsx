"use client";

import { UserContext } from "@/context/userContext";
import { useCursorList } from "@/hooks/use-cursor-list";
import { fetchPage, getPageSize } from "@/lib/pagination";
import type { BasicTrackPage } from "@/types/track/track";
import { useCallback, useContext } from "react";
import EmptyState from "../emptyState";
import TrackCard from "../track/trackCard";
import { Spinner } from "../ui/spinner";

const tracksTexts = {
  loadError: "Unable to load tracks.",
  loadMoreError: "Unable to load more tracks.",
};

interface Props {
  endpoint: string;
  emptyText: string;
}

function UserTracks({ endpoint, emptyText }: Props) {
  const userContext = useContext(UserContext);
  const fetchTracks = useCallback(async (lastId?: number) => {
    const page = await fetchPage<BasicTrackPage>(
      endpoint,
      { limit: getPageSize(), lastId },
      userContext.protectedFetch,
    );
    return page && { items: page.tracks, cursor: page.lastId };
  }, [userContext, endpoint]);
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

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  return (
    <div className="flex w-full grow flex-col">
      {hasError && (
        <p className="text-sm text-destructive">
          {tracks.length === 0 ? tracksTexts.loadError : tracksTexts.loadMoreError}
        </p>
      )}
      {isEmpty ? (
        <EmptyState label={emptyText} />
      ) : (
        <>
          <div className="flex flex-col divide-y">
            {tracks.map((item, i) => (
              <TrackCard
                key={`${item.id}-${i}`}
                track={item}
                onDeleted={() => removeTrack(item.id)}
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

export default UserTracks;
