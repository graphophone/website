"use client";

import { userLikedPlaylistsEndpoint, userPlaylistsEndpoint } from "@/constants/api";
import { useCursorList } from "@/hooks/use-cursor-list";
import { fetchPage, getPageSize } from "@/lib/pagination";
import type { BasicPlaylistPage } from "@/types/playlist/playlist";
import type { BasicUserData } from "@/types/user/profile";
import { useCallback } from "react";
import EmptyState from "../emptyState";
import UserPlaylistCard from "./userPlaylistCard";
import { Spinner } from "../ui/spinner";

const playlistsTexts = {
  loadError: "Unable to load this user's playlists.",
  loadMoreError: "Unable to load more playlists.",
};

interface Props {
  profile: BasicUserData;
  liked?: boolean;
}

function UserPlaylists({ profile, liked = false }: Props) {
  const fetchPlaylists = useCallback(async (lastId?: number) => {
    const endpoint = liked ? userLikedPlaylistsEndpoint : userPlaylistsEndpoint;
    const page = await fetchPage<BasicPlaylistPage>(endpoint(profile.userId), { limit: getPageSize(), lastId });
    return page && { items: page.playlists, cursor: page.lastId };
  }, [profile.userId, liked]);
  const {
    items: playlists,
    setItems: setPlaylists,
    isLoading,
    isLoadingNextPage,
    hasError,
    isEmpty,
    endOfListRef,
  } = useCursorList(fetchPlaylists);

  const removePlaylist = (playlistId: number) => {
    setPlaylists(currentPlaylists => currentPlaylists.filter(item => item.id !== playlistId));
  };

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  return (
    <div className="flex w-full grow flex-col">
      {hasError && (
        <p className="text-sm text-destructive">
          {playlists.length === 0 ? playlistsTexts.loadError : playlistsTexts.loadMoreError}
        </p>
      )}
      {isEmpty ? (
        <EmptyState
          label={liked ?
            `${profile.username} hasn't liked any playlists yet` :
            `${profile.username} hasn't created any playlists yet`}
        />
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
