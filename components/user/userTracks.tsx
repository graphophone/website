"use client";

import { withCursor } from "@/constants/api";
import { UserContext, type IUserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { BasicTrackData, BasicTrackPage } from "@/types/track/track";
import { useContext, useEffect, useRef, useState } from "react";
import TrackCard from "../track/trackCard";
import { Spinner } from "../ui/spinner";

async function fetchTracksPage(
  userContext: IUserContext,
  endpoint: string,
  lastId?: number,
) {
  const response = await userContext.protectedFetch(withCursor(endpoint, lastId), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as BasicTrackPage;
}

interface Props {
  endpoint: string;
  emptyText: string;
}

function UserTracks({ endpoint, emptyText }: Props) {
  const userContext = useContext(UserContext);
  const [tracks, setTracks] = useState<BasicTrackData[]>([]);
  const [lastId, setLastId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endOfListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchTracksPage(userContext, endpoint);
        setTracks(data.tracks);
        setLastId(data.lastId);
      } catch {
        setError("Unable to load tracks.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [userContext, endpoint]);

  useEffect(() => {
    const endOfList = endOfListRef.current;
    if (!endOfList) {
      return;
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || isLoading || isLoadingNextPage || lastId === null) {
        return;
      }

      (async () => {
        setIsLoadingNextPage(true);
        try {
          const data = await fetchTracksPage(userContext, endpoint, lastId);
          setTracks(currentTracks => [...currentTracks, ...data.tracks]);
          setLastId(data.lastId);
          setError(null);
        } catch {
          setError("Unable to load more tracks.");
        } finally {
          setIsLoadingNextPage(false);
        }
      })();
    });
    observer.observe(endOfList);
    return () => observer.disconnect();
  }, [isLoading, isLoadingNextPage, lastId, userContext, endpoint]);

  const removeTrack = (trackId: number) => {
    setTracks(currentTracks => currentTracks.filter(item => item.id !== trackId));
  };

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  return (
    <div className="flex w-full flex-col">
      {error && <p className="text-sm text-destructive">{error}</p>}
      {tracks.length === 0 && !error ? (
        <p>
          {emptyText}
        </p>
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
