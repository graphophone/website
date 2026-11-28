"use client";

import { userPlaylistsEndpoint } from "@/constants/api";
import { UserContext, type IUserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { PlaylistData } from "@/types/playlist/playlist";
import type { MyProfile } from "@/types/user/profile";
import { useContext, useEffect, useRef, useState } from "react";
import UserPlaylistCard from "./userPlaylistCard";
import { Spinner } from "../ui/spinner";

const playlistsTexts = {
  loadError: "Unable to load this user's playlists.",
  loadMoreError: "Unable to load more playlists.",
};

async function fetchUserPlaylistsPage(
  userContext: IUserContext,
  userId: number,
  lastId?: number,
) {
  const response = await userContext.protectedFetch(userPlaylistsEndpoint(userId, lastId), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as PlaylistData[];
}

function UserPlaylists({ profile }: { profile: MyProfile }) {
  const userContext = useContext(UserContext);
  const [playlists, setPlaylists] = useState<PlaylistData[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endOfListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchUserPlaylistsPage(userContext, profile.userId);
        setPlaylists(data);
        setHasMore(data.length > 0);
      } catch {
        setError(playlistsTexts.loadError);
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
      if (!entries[0].isIntersecting || isLoading || isLoadingNextPage || !hasMore) {
        return;
      }

      (async () => {
        setIsLoadingNextPage(true);
        try {
          const data = await fetchUserPlaylistsPage(userContext, profile.userId, playlists.at(-1)?.id);
          setPlaylists(currentPlaylists => [...currentPlaylists, ...data]);
          setHasMore(data.length > 0);
          setError(null);
        } catch {
          setError(playlistsTexts.loadMoreError);
        } finally {
          setIsLoadingNextPage(false);
        }
      })();
    });
    observer.observe(endOfList);
    return () => observer.disconnect();
  }, [isLoading, isLoadingNextPage, hasMore, playlists, userContext, profile.userId]);

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  return (
    <div className="flex w-full flex-col">
      {error && <p className="text-sm text-destructive">{error}</p>}
      {playlists.length === 0 && !error ? (
        <p>{profile.username} hasn&apos;t created any playlists yet</p>
      ) : (
        <>
          <div className="flex flex-col divide-y">
            {playlists.map(item => <UserPlaylistCard key={item.id} playlist={item} />)}
          </div>
          <div ref={endOfListRef} className="flex min-h-8 w-full justify-center">
            {isLoadingNextPage && <Spinner className="size-8" />}
          </div>
        </>
      )}
    </div>
  );
}

export default UserPlaylists;
