"use client";

import {
  addMusicToPlaylistEndpoint,
  likeMusicEndpoint,
} from "@/constants/api";
import { PlayerContext } from "@/context/playerContext";
import { UserContext } from "@/context/userContext";
import { ToastContext } from "@/context/toastContext";
import { isRequestError } from "@/lib/error";
import type { MusicEntry } from "@/types/music/music";
import Image from "next/image";
import Link from "next/link";
import React, { useContext, useState } from "react";
import { Badge } from "../ui/badge";
import S3Image from "../s3Image";
import UserChip from "../user/userChip";
import MusicMenu from "./musicMenu";
import MusicActionsRow from "./musicActionsRow";

interface Props {
  music: MusicEntry;
  onDeleted: () => void;
  menuItems?: React.ReactNode;
}

function MusicCard({ music, onDeleted, menuItems }: Props) {
  const userContext = useContext(UserContext);
  const { currentMusic, isPlaying, playMusic, togglePlay } = useContext(PlayerContext);
  const toastContext = useContext(ToastContext);
  const [musicData, setMusicData] = useState(music);
  const isUploaded = musicData.uploadStatus === "uploaded";
  const isOwner = !!musicData.uploader && userContext.user?.userId === musicData.uploader.userId;
  const isCurrent = currentMusic?.id === musicData.id;

  const handlePlay = () => {
    if (isCurrent) {
      togglePlay();
      return;
    }

    void playMusic({
      ...musicData,
      categories: [],
      createdAt: 0,
    });
  };

  const handleLike = async () => {
    const response = await userContext.protectedFetch(likeMusicEndpoint(musicData.id), {
      method: "PATCH",
    });
    if (isRequestError(response)) {
      toastContext.show({ title: "Failed to like music", type: "error" });
      return;
    }

    setMusicData(currentMusic => {
      const isLiked = !currentMusic.isLiked;
      return {
        ...currentMusic,
        isLiked,
        likeCount: currentMusic.likeCount + (isLiked ? 1 : -1),
      };
    });
  };

  const handleAddToPlaylist = async () => {
    const response = await userContext.protectedFetch(addMusicToPlaylistEndpoint(musicData.id), {
      method: "POST",
    });
    toastContext.show({
      title: isRequestError(response) ? "Failed to add to playlist" : "Added to playlist",
      type: isRequestError(response) ? "error" : "success",
    });
  };

  return (
    <div className="w-full py-3 md:py-4">
      <div className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 md:grid-rows-[auto_1fr] md:gap-x-4">
        <div className="relative size-20 shrink-0 overflow-clip rounded-[6px] md:row-span-2 md:size-36">
          {musicData.thumbnailUrl ? (
            <S3Image
              src={musicData.thumbnailUrl}
              alt="music thumbnail"
              fill={true}
              style={{ objectFit: "cover" }}
            />
          ) : (
            <Image src="/images/empty_thumbnail.png" fill={true} alt="empty music thumbnail" />
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href={`/music/${musicData.id}`}
              className="min-w-0 flex-1 truncate text-lg font-bold md:text-xl"
              title={musicData.title}
            >
              {musicData.title}
            </Link>
            {isOwner && musicData.uploadStatus !== "uploaded" && (
              <Badge className="shrink-0">{musicData.uploadStatus}</Badge>
            )}
            <MusicMenu
              musicId={musicData.id}
              isOwner={isOwner}
              isUploaded={isUploaded}
              onDeleted={onDeleted}
            >
              {menuItems}
            </MusicMenu>
          </div>
          {musicData.uploader ?
            <UserChip profile={musicData.uploader} withFollowButton={true} /> :
            <span className="text-sm text-foreground/50">Failed to get user</span>
          }
        </div>

        {isUploaded && (
          <MusicActionsRow
            className="col-span-2 md:col-span-1 md:self-end"
            durationSeconds={musicData.durationSeconds}
            isLiked={musicData.isLiked}
            isPlaying={isCurrent && isPlaying}
            playCount={musicData.playCount}
            likeCount={musicData.likeCount}
            onPlay={handlePlay}
            onLike={handleLike}
            onAddToPlaylist={handleAddToPlaylist}
          />
        )}
      </div>
    </div>
  );
}

export default MusicCard;
