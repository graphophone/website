"use client";

import { playlistEndpoint, togglePlaylistLikeEndpoint } from "@/constants/api";
import { PlayerContext } from "@/context/playerContext";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { useRequireLogin } from "@/hooks/use-require-login";
import { isRequestError } from "@/lib/error";
import { formatTotalDuration } from "@/lib/units";
import { formatCompactCount } from "@/lib/utils";
import type { BasicPlaylistData, PlaylistLikeData } from "@/types/playlist/playlist";
import { useRouter } from "next/navigation";
import { Heart, PlayCircle } from "phosphor-react";
import { useContext, useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Spinner } from "../ui/spinner";
import PlayableThumbnail from "../playableThumbnail";
import PrivateBadge from "../privateBadge";
import UserChip from "../user/userChip";
import PlaylistTracks from "./playlistTracks";
import PlaylistMenu from "./playlistMenu";
import type { PlaylistUpdate } from "./editPlaylistDialog";

function PlaylistOverview({ playlistId }: { playlistId: number }) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const requireLogin = useRequireLogin();
  const { currentPlaylistId, isPlaying, playPlaylist, togglePlay } = useContext(PlayerContext);
  const router = useRouter();
  const [playlist, setPlaylist] = useState<BasicPlaylistData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const isOwner = !!playlist?.uploader && userContext.user?.userId === playlist.uploader.userId;
  const isCurrent = playlist !== null && currentPlaylistId === playlist.id;

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const res = await fetch(playlistEndpoint(playlistId), {
        method: "GET",
        credentials: "include",
      });

      if (isRequestError(res)) {
        toastContext.show({
          title: "Playlist not found",
          description: "Try again later",
          type: "error",
        });
        setIsLoading(false);
        router.push("/");
        return;
      }

      const data: BasicPlaylistData = await res.json();
      setPlaylist(data);
      setIsLoading(false);
    })();
  }, [playlistId, router, toastContext]);

  const updatePlaylist = (update: PlaylistUpdate) => {
    setPlaylist(currentPlaylist => currentPlaylist && { ...currentPlaylist, ...update });
  };

  const handleLike = async () => {
    if (!requireLogin()) {
      return;
    }
    const response = await userContext.protectedFetch(togglePlaylistLikeEndpoint(playlistId), {
      method: "PATCH",
    });
    if (isRequestError(response)) {
      toastContext.show({ title: "Failed to like playlist", type: "error" });
      return;
    }

    const { isLiked }: PlaylistLikeData = await response.json();
    setPlaylist(currentPlaylist => currentPlaylist && {
      ...currentPlaylist,
      isLiked,
      likeCount: currentPlaylist.likeCount + Number(isLiked) - Number(currentPlaylist.isLiked),
    });
  };

  if (isLoading || playlist === null) {
    return (
      <div className="w-full h-full flex justify-center items-center">
        <Spinner className="size-32" />
      </div>
    );
  }

  return (
    <Card className="w-full grow">
      <CardContent className="w-full h-full flex flex-col gap-4.5">
        <div className="flex w-full min-w-0 items-start gap-3 md:gap-4.5">
          <PlayableThumbnail
            className="size-24 md:size-41"
            thumbnailUrl={playlist.thumbnailUrl}
            alt="playlist thumbnail"
            emptyAlt="empty playlist thumbnail"
            canPlay={true}
            isPlaying={isCurrent && isPlaying}
            onPlay={() => (isCurrent ? togglePlay() : void playPlaylist(playlist.id))}
            isCurrent={isCurrent}
          />

          <div className="min-w-0 flex flex-1 flex-col gap-2">
            <div className="flex items-start gap-2">
              <h1 className="min-w-0 flex-1 line-clamp-2 break-words text-xl font-bold md:text-3xl" title={playlist.name}>
                {playlist.name}
              </h1>
              {!playlist.isVisible && <PrivateBadge className="mt-1.5 md:mt-2.5" />}
              {isOwner && (
                <PlaylistMenu
                  playlistId={playlist.id}
                  name={playlist.name}
                  isVisible={playlist.isVisible}
                  onUpdated={updatePlaylist}
                  onDeleted={() => router.push(`/user/${userContext.user?.userId}/playlists`)}
                />
              )}
            </div>
            {playlist.uploader ?
              <UserChip profile={playlist.uploader} /> :
              <span className="text-sm text-foreground/50">Failed to get user</span>
            }
            <span className="text-sm text-foreground">
              {playlist.tracksCount} tracks
              {" • "}
              {formatTotalDuration(playlist.totalDurationSeconds)}
            </span>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <Button
                className="shrink-0 cursor-pointer text-foreground"
                variant="outline"
                onClick={handleLike}
                aria-label={playlist.isLiked ? "Liked" : "Like"}
              >
                <Heart
                  className={playlist.isLiked ? "fill-red-500 text-red-500" : undefined}
                  weight={playlist.isLiked ? "fill" : "regular"}
                />
                <span className="hidden md:inline">{playlist.isLiked ? "Liked" : "Like"}</span>
              </Button>
              <span className="flex items-center gap-1 text-foreground/70">
                <PlayCircle />
                {formatCompactCount(playlist.playCount)}
                {" • "}
                <Heart />
                {formatCompactCount(playlist.likeCount)}
              </span>
            </div>
          </div>
        </div>
        <section className="flex flex-col border-t pt-4">
          <PlaylistTracks playlistId={playlistId} isOwner={isOwner} />
        </section>
      </CardContent>
    </Card>
  );
}

export default PlaylistOverview;
