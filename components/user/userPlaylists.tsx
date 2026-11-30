"use client";

import { userLikedPlaylistsEndpoint, userPlaylistsEndpoint } from "@/constants/api";
import { isRequestError } from "@/lib/error";
import type { BasicPlaylistData, BasicPlaylistPage } from "@/types/playlist/playlist";
import type { BasicUserData } from "@/types/user/profile";
import { useEffect, useRef, useState } from "react";
import UserPlaylistCard from "./userPlaylistCard";
import { Spinner } from "../ui/spinner";

const playlistsTexts = {
  loadError: "Unable to load this user's playlists.",
  loadMoreError: "Unable to load more playlists.",
};

async function fetchUserPlaylistsPage(userId: number, liked: boolean, lastId?: number) {
  const endpoint = liked ? userLikedPlaylistsEndpoint : userPlaylistsEndpoint;
  const response = await fetch(endpoint(userId, lastId), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as BasicPlaylistPage;
}

interface Props {
  profile: BasicUserData;
  liked?: boolean;
}

function UserPlaylists({ profile, liked = false }: Props) {
  const [playlists, setPlaylists] = useState<BasicPlaylistData[]>([]);
  const [lastId, setLastId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endOfListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchUserPlaylistsPage(profile.userId, liked);
        setPlaylists(data.playlists);
        setLastId(data.lastId);
      } catch {
        setError(playlistsTexts.loadError);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [profile.userId, liked]);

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
          const data = await fetchUserPlaylistsPage(profile.userId, liked, lastId);
          setPlaylists(currentPlaylists => [...currentPlaylists, ...data.playlists]);
          setLastId(data.lastId);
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
  }, [isLoading, isLoadingNextPage, lastId, profile.userId, liked]);

  const removePlaylist = (playlistId: number) => {
    setPlaylists(currentPlaylists => currentPlaylists.filter(item => item.id !== playlistId));
  };

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  return (
    <div className="flex w-full flex-col">
      {error && <p className="text-sm text-destructive">{error}</p>}
      {playlists.length === 0 && !error ? (
        <p>
          {liked ?
            `${profile.username} hasn't liked any playlists yet` :
            `${profile.username} hasn't created any playlists yet`}
        </p>
      ) : (
        <>
          <div className="flex flex-col divide-y">
            {playlists.map(item => (
              <UserPlaylistCard
                key={item.id}
                playlist={item}
                onDeleted={() => removePlaylist(item.id)}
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

export default UserPlaylists;
