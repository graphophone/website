"use client";

import { userLikedTracksEndpoint, userTracksEndpoint } from "@/constants/api";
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
  liked: boolean,
  lastId?: number,
) {
  const endpoint = liked ? userLikedTracksEndpoint : userTracksEndpoint;
  const response = await userContext.protectedFetch(endpoint(userId, lastId), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as BasicTrackPage;
}

interface Props {
  profile: BasicUserData;
  liked?: boolean;
}

function UserTracks({ profile, liked = false }: Props) {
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
        const data = await fetchUserTracksPage(userContext, profile.userId, liked);
        setTracks(data.tracks);
        setLastId(data.lastId);
      } catch {
        setError("Unable to load this user's tracks.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [userContext, profile.userId, liked]);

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
          const data = await fetchUserTracksPage(userContext, profile.userId, liked, lastId);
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
  }, [isLoading, isLoadingNextPage, lastId, userContext, profile.userId, liked]);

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
          {liked ?
            `${profile.username} hasn't liked any tracks yet` :
            `${profile.username} hasn't uploaded any tracks yet`}
        </p>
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
