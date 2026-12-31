"use client";

import { toggleTrackLikeEndpoint } from "@/constants/api";
import { PlayerContext } from "@/context/playerContext";
import { UserContext } from "@/context/userContext";
import { ToastContext } from "@/context/toastContext";
import { useRequireLogin } from "@/hooks/use-require-login";
import { isRequestError } from "@/lib/error";
import { canDeleteTrack, canReuploadAudio, uploadStatusLabels } from "@/lib/track";
import type { BasicTrackData, TrackLikeData } from "@/types/track/track";
import React, { useContext, useState } from "react";
import { Badge } from "../ui/badge";
import PlayableThumbnail from "../playableThumbnail";
import PlayableLink from "../playableLink";
import PrivateBadge from "../privateBadge";
import UserChip from "../user/userChip";
import UsernameLink from "../user/usernameLink";
import BannedBadge from "./bannedBadge";
import TrackMenu from "./trackMenu";
import TrackActionsRow from "./trackActionsRow";
import AddToPlaylistDialog from "../playlist/addToPlaylistDialog";

interface Props {
  track: BasicTrackData;
  playlistId?: number;
  onDeleted: () => void;
  menuItems?: React.ReactNode;
}

function TrackCard({ track, playlistId, onDeleted, menuItems }: Props) {
  const userContext = useContext(UserContext);
  const { currentTrack, isPlaying, playTrack, playPlaylist, togglePlay } = useContext(PlayerContext);
  const toastContext = useContext(ToastContext);
  const requireLogin = useRequireLogin();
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

    if (playlistId === undefined) {
      void playTrack(trackData);
      return;
    }

    void playPlaylist(playlistId, trackData.id);
  };

  const handleLike = async () => {
    if (!requireLogin()) {
      return;
    }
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
      <div className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-3 gap-y-1 md:gap-x-4 md:gap-y-2">
        <PlayableThumbnail
          className="row-span-2 size-20 md:size-32"
          thumbnailUrl={trackData.thumbnailUrl}
          alt="track thumbnail"
          emptyAlt="empty track thumbnail"
          canPlay={isUploaded}
          isPlaying={isCurrent && isPlaying}
          onPlay={handlePlay}
          isCurrent={isCurrent}
        />

        <div className="flex min-w-0 flex-col gap-0.5 md:gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <PlayableLink
              href={`/tracks/${trackData.id}`}
              className="min-w-0 flex-1 truncate text-lg font-bold md:text-xl"
              title={trackData.title}
              onPlay={isUploaded ? handlePlay : undefined}
            >
              {trackData.title}
            </PlayableLink>
            {trackData.isBanned && <BannedBadge trackId={trackData.id} />}
            {!trackData.isVisible && <PrivateBadge />}
            {trackData.uploadStatus !== "uploaded" && (
              <Badge className="shrink-0">{uploadStatusLabels[trackData.uploadStatus]}</Badge>
            )}
            <TrackMenu
              trackId={trackData.id}
              isOwner={isOwner}
              canDelete={canDeleteTrack(trackData.uploadStatus)}
              canReuploadAudio={canReuploadAudio(trackData.uploadStatus)}
              onAudioReuploaded={() => setTrackData(currentTrack => ({
                ...currentTrack,
                uploadStatus: "waiting_for_processing",
              }))}
              onDeleted={onDeleted}
            >
              {menuItems}
            </TrackMenu>
          </div>
          {trackData.uploader ? (
            <>
              <UsernameLink className="md:hidden" profile={trackData.uploader} />
              <UserChip className="hidden md:flex" profile={trackData.uploader} />
            </>
          ) : (
            <span className="text-xs text-foreground/50 md:text-sm">Failed to get user</span>
          )}
        </div>

        {isUploaded && (
          <TrackActionsRow
            className="self-end"
            durationSeconds={trackData.durationSeconds}
            isLiked={trackData.isLiked}
            playCount={trackData.playCount}
            likeCount={trackData.likeCount}
            onLike={handleLike}
            onAddToPlaylist={() => requireLogin() && setIsAddToPlaylistOpen(true)}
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
