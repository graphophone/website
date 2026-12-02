"use client";

import { playlistsForTrackEndpoint, togglePlaylistTrackEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext, type IUserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { PlaylistForm } from "@/types/playlist/forms";
import type { PlaylistForTrackData, PlaylistMembershipData } from "@/types/playlist/playlist";
import { toIsVisible } from "@/types/visibility/visibility";
import Image from "next/image";
import { Check, Lock, Plus } from "phosphor-react";
import { useContext, useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import S3Image from "../s3Image";
import CreatePlaylistDialog from "./createPlaylistDialog";

const playlistsTexts = {
  loadError: "Unable to load your playlists.",
  empty: "You don't have any playlists yet.",
  notFound: "No playlists found.",
  loggedOut: "Log in to add tracks to your playlists.",
};

const searchDebounceMs = 300;

async function fetchPlaylistsForTrack(
  userContext: IUserContext,
  trackId: number,
  searchToken: string,
) {
  const response = await userContext.protectedFetch(playlistsForTrackEndpoint(trackId, searchToken), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as PlaylistForTrackData[];
}

interface Props {
  trackId: number;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

function AddToPlaylistDialog({ trackId, isOpen, onOpenChange }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [playlists, setPlaylists] = useState<PlaylistForTrackData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [togglingPlaylistId, setTogglingPlaylistId] = useState<number | null>(null);
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const userId = userContext.user?.userId;
  const searchToken = search.trim();

  useEffect(() => {
    if (!isOpen || userId === undefined) {
      return;
    }

    let isCancelled = false;
    const timeout = setTimeout(async () => {
      setIsLoading(true);
      try {
        const data = await fetchPlaylistsForTrack(userContext, Number(trackId), searchToken);
        if (!isCancelled) {
          setPlaylists(data);
          setError(null);
        }
      } catch {
        if (!isCancelled) {
          setError(playlistsTexts.loadError);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }, searchDebounceMs);

    return () => {
      isCancelled = true;
      clearTimeout(timeout);
    };
  }, [userContext, isOpen, userId, trackId, searchToken]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setSearch("");
      setIsLoading(true);
    }
    onOpenChange(open);
  };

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
    setPlaylists(currentPlaylists => currentPlaylists.map(item =>
      item.id === playlistId ? { ...item, isAdded } : item
    ));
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
        isVisible: toIsVisible(data.visibility),
        isAdded: false,
      },
      ...currentPlaylists,
    ]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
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
                {playlists.length === 0 && !error ? (
                  <p className="text-sm text-foreground">
                    {searchToken ? playlistsTexts.notFound : playlistsTexts.empty}
                  </p>
                ) : (
                  playlists.map(item => (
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
                      {item.isAdded && <Check className="ml-auto shrink-0" aria-label="Added" />}
                    </Button>
                  ))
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
