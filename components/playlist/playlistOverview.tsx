"use client";

import { playlistEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { PlaylistEntry } from "@/types/playlist/playlist";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { Card, CardContent } from "../ui/card";
import { Spinner } from "../ui/spinner";
import S3Image from "../s3Image";
import UserChip from "../user/userChip";
import PlaylistMusic from "./playlistMusic";
import PlaylistMenu from "./playlistMenu";

function PlaylistOverview({ playlistId }: { playlistId: number }) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const router = useRouter();
  const [playlist, setPlaylist] = useState<PlaylistEntry | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const isOwner = !!playlist?.uploader && userContext.user?.userId === playlist.uploader.userId;

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const res = await fetch(playlistEndpoint(playlistId), {
        method: "GET",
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

      const data: PlaylistEntry = await res.json();
      setPlaylist(data);
      setIsLoading(false);
    })();
  }, [playlistId, router, toastContext]);

  const renamePlaylist = (name: string) => {
    setPlaylist(currentPlaylist => currentPlaylist && { ...currentPlaylist, name });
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
          <div className="relative size-24 shrink-0 overflow-clip rounded-[6px] md:size-48">
            {playlist.thumbnailId ?
              <S3Image
                src={playlist.thumbnailId}
                alt="playlist thumbnail"
                style={{ objectFit: "cover" }}
                fill={true}
              /> :
              <Image
                src="/images/empty_thumbnail.png"
                fill={true}
                alt="empty playlist thumbnail"
              />
            }
          </div>

          <div className="min-w-0 flex flex-1 flex-col gap-2">
            <div className="flex items-start gap-2">
              <h1 className="min-w-0 flex-1 line-clamp-2 break-words text-xl font-bold md:text-3xl" title={playlist.name}>
                {playlist.name}
              </h1>
              {isOwner && (
                <PlaylistMenu
                  playlistId={playlist.id}
                  name={playlist.name}
                  onRenamed={renamePlaylist}
                  onDeleted={() => router.push(`/user/${userContext.user?.userId}/playlists`)}
                />
              )}
            </div>
            {playlist.uploader ?
              <UserChip profile={playlist.uploader} withFollowButton={true} /> :
              <span className="text-sm text-foreground/50">Failed to get user</span>
            }
          </div>
        </div>
        <section className="flex flex-col border-t pt-4">
          <PlaylistMusic playlistId={playlistId} isOwner={isOwner} />
        </section>
      </CardContent>
    </Card>
  );
}

export default PlaylistOverview;
