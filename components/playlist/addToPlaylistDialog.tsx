"use client";

import { togglePlaylistTrackEndpoint, userPlaylistsEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { PlaylistForm } from "@/types/playlist/forms";
import type { BasicPlaylistData, BasicPlaylistPage, PlaylistMembershipData } from "@/types/playlist/playlist";
import { toIsVisible } from "@/types/visibility/visibility";
import Image from "next/image";
import { Lock, Plus } from "phosphor-react";
import { useContext, useEffect, useRef, useState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import S3Image from "../s3Image";
import CreatePlaylistDialog from "./createPlaylistDialog";

const playlistsTexts = {
  loadError: "Unable to load your playlists.",
  loadMoreError: "Unable to load more playlists.",
  empty: "You don't have any playlists yet.",
  notFound: "No playlists found.",
  loggedOut: "Log in to add tracks to your playlists.",
};

async function fetchMyPlaylistsPage(userId: number, lastId?: number) {
  const response = await fetch(userPlaylistsEndpoint(userId, lastId), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as BasicPlaylistPage;
}

interface Props {
  trackId: number;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

function AddToPlaylistDialog({ trackId, isOpen, onOpenChange }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [playlists, setPlaylists] = useState<BasicPlaylistData[]>([]);
  const [lastId, setLastId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [togglingPlaylistId, setTogglingPlaylistId] = useState<number | null>(null);
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const endOfListRef = useRef<HTMLDivElement>(null);
  const userId = userContext.user?.userId;
  const searchToken = search.trim().toLowerCase();
  // replace with the backend search once it exists
  const visiblePlaylists = playlists.filter(item => item.name.toLowerCase().includes(searchToken));

  useEffect(() => {
    if (!isOpen || userId === undefined) {
      return;
    }

    (async () => {
      setIsLoading(true);
      setSearch("");
      try {
        const data = await fetchMyPlaylistsPage(userId);
        setPlaylists(data.playlists);
        setLastId(data.lastId);
        setError(null);
      } catch {
        setError(playlistsTexts.loadError);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [isOpen, userId]);

  useEffect(() => {
    const endOfList = endOfListRef.current;
    if (!endOfList || userId === undefined) {
      return;
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || isLoading || isLoadingNextPage || lastId === null) {
        return;
      }

      (async () => {
        setIsLoadingNextPage(true);
        try {
          const data = await fetchMyPlaylistsPage(userId, lastId);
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
  }, [isLoading, isLoadingNextPage, lastId, userId]);

  const handleToggle = async (playlistId: number) => {
    setTogglingPlaylistId(playlistId);
    const response = await userContext.protectedFetch(togglePlaylistTrackEndpoint(playlistId), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackId: Number(trackId) }),
    });
    setTogglingPlaylistId(null);
    if (isRequestError(response)) {
      toastContext.show({ title: "Failed to update playlist", type: "error" });
      return;
    }
    const { isAdded }: PlaylistMembershipData = await response.json();
    // show whether the track is in each playlist once the backend returns it
    toastContext.show({
      title: isAdded ? "Added to playlist" : "Removed from playlist",
      type: "success",
    });
  };

  const handlePlaylistCreated = (playlistId: number, data: PlaylistForm) => {
    setPlaylists(currentPlaylists => [
      {
        id: playlistId,
        name: data.name,
        uploader: userContext.user,
        tracksCount: 0,
        totalDurationSeconds: 0,
        likeCount: 0,
        isLiked: false,
        isVisible: toIsVisible(data.visibility),
      },
      ...currentPlaylists,
    ]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add to playlist</DialogTitle>
        </DialogHeader>
        {userContext.user ? (
          <>
            <Input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search playlists"
              aria-label="Search playlists"
              className="text-foreground placeholder:text-foreground/60"
            />
            {isLoading ?
              <div className="flex w-full justify-center"><Spinner className="size-8" /></div> :
              <div className="flex max-h-72 flex-col overflow-y-auto">
                {error && <p className="text-sm text-destructive">{error}</p>}
                {visiblePlaylists.length === 0 && !error ? (
                  <p className="text-sm text-foreground">
                    {searchToken ? playlistsTexts.notFound : playlistsTexts.empty}
                  </p>
                ) : (
                  <>
                    {visiblePlaylists.map(item => (
                      <Button
                        key={item.id}
                        variant="ghost"
                        className="h-auto w-full cursor-pointer justify-start gap-3 py-2 text-foreground"
                        disabled={togglingPlaylistId === item.id}
                        onClick={() => handleToggle(item.id)}
                      >
                        <div className="relative size-10 shrink-0 overflow-clip rounded-[6px]">
                          {item.thumbnailUrl ? (
                            <S3Image
                              src={item.thumbnailUrl}
                              alt="playlist thumbnail"
                              fill={true}
                              style={{ objectFit: "cover" }}
                            />
                          ) : (
                            <Image src="/images/empty_thumbnail.png" fill={true} alt="empty playlist thumbnail" />
                          )}
                        </div>
                        <span className="min-w-0 truncate text-sm" title={item.name}>{item.name}</span>
                        {!item.isVisible && <Lock className="shrink-0" aria-label="Private" />}
                      </Button>
                    ))}
                    <div ref={endOfListRef} className="flex min-h-8 w-full justify-center">
                      {isLoadingNextPage && <Spinner className="size-6" />}
                    </div>
                  </>
                )}
              </div>
            }
            <DialogFooter>
              <Button
                variant="outline"
                className="cursor-pointer"
                onClick={() => setIsCreatePlaylistOpen(true)}
              >
                <Plus />
                Create playlist
              </Button>
            </DialogFooter>
            <CreatePlaylistDialog
              isOpen={isCreatePlaylistOpen}
              onOpenChange={setIsCreatePlaylistOpen}
              onCreated={handlePlaylistCreated}
            />
          </>
        ) : (
          <p className="text-sm text-foreground">{playlistsTexts.loggedOut}</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default AddToPlaylistDialog;
