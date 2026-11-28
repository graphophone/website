"use client";

import { userTracksEndpoint } from "@/constants/api";
import { UserContext, type IUserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { BasicTrackData, BasicTrackPage } from "@/types/track/track";
import type { BasicUserData } from "@/types/user/profile";
import { useContext, useEffect, useRef, useState } from "react";
import TrackCard from "../track/trackCard";
import { Spinner } from "../ui/spinner";

async function fetchUserTracksPage(
  userContext: IUserContext,
  userId: number,
  pageNumber: number,
) {
  const response = await userContext.protectedFetch(userTracksEndpoint(userId, pageNumber), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as BasicTrackPage;
}

function UserTracks({ profile }: { profile: BasicUserData }) {
  const userContext = useContext(UserContext);
  const [tracks, setTracks] = useState<BasicTrackData[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endOfListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchUserTracksPage(userContext, profile.userId, 1);
        setTracks(data.tracks);
        setTotalPages(data.totalPages);
      } catch {
        setError("Unable to load this user's tracks.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [userContext, profile.userId]);

  useEffect(() => {
    const endOfList = endOfListRef.current;
    if (!endOfList) {
      return;
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || isLoading || isLoadingNextPage || pageNumber >= totalPages) {
        return;
      }

      (async () => {
        setIsLoadingNextPage(true);
        try {
          const data = await fetchUserTracksPage(userContext, profile.userId, pageNumber + 1);
          setTracks(currentTracks => [...currentTracks, ...data.tracks]);
          setTotalPages(data.totalPages);
          setPageNumber(currentPage => currentPage + 1);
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
  }, [isLoading, isLoadingNextPage, pageNumber, totalPages, userContext, profile.userId]);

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
        <p>{profile.username} hasn&apos;t uploaded any tracks yet</p>
      ) : (
        <>
          <div className="flex flex-col divide-y">
            {tracks.map(item => (
              <TrackCard key={item.id} track={item} onDeleted={() => removeTrack(item.id)} />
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
