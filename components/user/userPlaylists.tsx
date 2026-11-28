"use client";

import { userPlaylistsEndpoint } from "@/constants/api";
import { isRequestError } from "@/lib/error";
import type { BasicPlaylistData } from "@/types/playlist/playlist";
import type { BasicUserData } from "@/types/user/profile";
import { useEffect, useRef, useState } from "react";
import UserPlaylistCard from "./userPlaylistCard";
import { Spinner } from "../ui/spinner";

const playlistsTexts = {
  loadError: "Unable to load this user's playlists.",
  loadMoreError: "Unable to load more playlists.",
};

async function fetchUserPlaylistsPage(userId: number, lastId?: number) {
  const response = await fetch(userPlaylistsEndpoint(userId, lastId), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as BasicPlaylistData[];
}

function UserPlaylists({ profile }: { profile: BasicUserData }) {
  const [playlists, setPlaylists] = useState<BasicPlaylistData[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endOfListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchUserPlaylistsPage(profile.userId);
        setPlaylists(data);
        setHasMore(data.length > 0);
      } catch {
        setError(playlistsTexts.loadError);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [profile.userId]);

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
          const data = await fetchUserPlaylistsPage(profile.userId, playlists.at(-1)?.id);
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
  }, [isLoading, isLoadingNextPage, hasMore, playlists, profile.userId]);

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
