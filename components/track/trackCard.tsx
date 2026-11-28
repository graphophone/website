"use client";

import { toggleTrackLikeEndpoint } from "@/constants/api";
import { PlayerContext } from "@/context/playerContext";
import { UserContext } from "@/context/userContext";
import { ToastContext } from "@/context/toastContext";
import { isRequestError } from "@/lib/error";
import type { BasicTrackData, TrackLikeData } from "@/types/track/track";
import Image from "next/image";
import Link from "next/link";
import React, { useContext, useState } from "react";
import { Badge } from "../ui/badge";
import S3Image from "../s3Image";
import UserChip from "../user/userChip";
import TrackMenu from "./trackMenu";
import TrackActionsRow from "./trackActionsRow";
import AddToPlaylistDialog from "../playlist/addToPlaylistDialog";

interface Props {
  track: BasicTrackData;
  onDeleted: () => void;
  menuItems?: React.ReactNode;
}

function TrackCard({ track, onDeleted, menuItems }: Props) {
  const userContext = useContext(UserContext);
  const { currentTrack, isPlaying, playTrack, togglePlay } = useContext(PlayerContext);
  const toastContext = useContext(ToastContext);
  const [trackData, setTrackData] = useState(track);
  const [isAddToPlaylistOpen, setIsAddToPlaylistOpen] = useState(false);
  const isUploaded = trackData.uploadStatus === "uploaded";
  const isOwner = !!trackData.uploader && userContext.user?.userId === trackData.uploader.userId;
  const isCurrent = currentTrack?.id === trackData.id;

  const handlePlay = () => {
    if (isCurrent) {
      togglePlay();
      return;
    }

    void playTrack(trackData);
  };

  const handleLike = async () => {
    const response = await userContext.protectedFetch(toggleTrackLikeEndpoint(trackData.id), {
      method: "PATCH",
    });
    if (isRequestError(response)) {
      toastContext.show({ title: "Failed to like track", type: "error" });
      return;
    }

    const { isLiked }: TrackLikeData = await response.json();
    setTrackData(currentTrack => ({
      ...currentTrack,
      isLiked,
      likeCount: currentTrack.likeCount + Number(isLiked) - Number(currentTrack.isLiked),
    }));
  };

  return (
    <div className="w-full py-3 md:py-4">
      <div className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 md:grid-rows-[auto_1fr] md:gap-x-4">
        <div className="relative size-20 shrink-0 overflow-clip rounded-[6px] md:row-span-2 md:size-36">
          {trackData.thumbnailUrl ? (
            <S3Image
              src={trackData.thumbnailUrl}
              alt="track thumbnail"
              fill={true}
              style={{ objectFit: "cover" }}
            />
          ) : (
            <Image src="/images/empty_thumbnail.png" fill={true} alt="empty track thumbnail" />
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href={`/tracks/${trackData.id}`}
              className="min-w-0 flex-1 truncate text-lg font-bold md:text-xl"
              title={trackData.title}
            >
              {trackData.title}
            </Link>
            {isOwner && trackData.uploadStatus !== "uploaded" && (
              <Badge className="shrink-0">{trackData.uploadStatus}</Badge>
            )}
            <TrackMenu
              trackId={trackData.id}
              isOwner={isOwner}
              isUploaded={isUploaded}
              onDeleted={onDeleted}
            >
              {menuItems}
            </TrackMenu>
          </div>
          {trackData.uploader ?
            <UserChip profile={trackData.uploader} /> :
            <span className="text-sm text-foreground/50">Failed to get user</span>
          }
        </div>

        {isUploaded && (
          <TrackActionsRow
            className="col-span-2 md:col-span-1 md:self-end"
            durationSeconds={trackData.durationSeconds}
            isLiked={trackData.isLiked}
            isPlaying={isCurrent && isPlaying}
            playCount={trackData.playCount}
            likeCount={trackData.likeCount}
            onPlay={handlePlay}
            onLike={handleLike}
            onAddToPlaylist={() => setIsAddToPlaylistOpen(true)}
          />
        )}
      </div>
      <AddToPlaylistDialog
        trackId={trackData.id}
        isOpen={isAddToPlaylistOpen}
        onOpenChange={setIsAddToPlaylistOpen}
      />
    </div>
  );
}

export default TrackCard;
