"use client";

import { PlayerContext } from "@/context/playerContext";
import { UserContext } from "@/context/userContext";
import { formatTotalDuration } from "@/lib/units";
import { formatCompactCount } from "@/lib/utils";
import type { BasicPlaylistData } from "@/types/playlist/playlist";
import Link from "next/link";
import { Heart } from "phosphor-react";
import { useContext, useState } from "react";
import PlayableThumbnail from "../playableThumbnail";
import PrivateBadge from "../privateBadge";
import PlaylistMenu from "../playlist/playlistMenu";
import UserChip from "./userChip";

interface Props {
  playlist: BasicPlaylistData;
  onDeleted: () => void;
}

function UserPlaylistCard({ playlist: initialPlaylist, onDeleted }: Props) {
  const userContext = useContext(UserContext);
  const { currentPlaylistId, isPlaying, playPlaylist, togglePlay } = useContext(PlayerContext);
  const [playlist, setPlaylist] = useState(initialPlaylist);
  const isCurrent = currentPlaylistId === playlist.id;
  const isOwner = !!playlist.uploader && userContext.user?.userId === playlist.uploader.userId;

  return (
    <div className="w-full py-3 md:py-4">
      <div className="flex w-full min-w-0 items-start gap-3 md:gap-4">
        <PlayableThumbnail
          className="size-20 md:size-32"
          thumbnailUrl={playlist.thumbnailUrl}
          alt="playlist thumbnail"
          emptyAlt="empty playlist thumbnail"
          canPlay={true}
          isPlaying={isCurrent && isPlaying}
          onPlay={() => (isCurrent ? togglePlay() : void playPlaylist(playlist.id))}
        />

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href={`/playlist/${playlist.id}`}
              className="min-w-0 flex-1 truncate text-lg font-bold hover:brightness-75 md:text-xl"
              title={playlist.name}
            >
              {playlist.name}
            </Link>
            {!playlist.isVisible && <PrivateBadge />}
            {isOwner && (
              <PlaylistMenu
                playlistId={playlist.id}
                name={playlist.name}
                isVisible={playlist.isVisible}
                onUpdated={update => setPlaylist(currentPlaylist => ({ ...currentPlaylist, ...update }))}
                onDeleted={onDeleted}
              />
            )}
          </div>
          {playlist.uploader ?
            <UserChip profile={playlist.uploader} /> :
            <span className="text-sm text-foreground/50">Failed to get user</span>
          }
          <span className="flex items-center gap-1 text-sm text-foreground/70">
            {playlist.tracksCount} tracks
            {" • "}
            {formatTotalDuration(playlist.totalDurationSeconds)}
            {" • "}
            <Heart />
            {formatCompactCount(playlist.likeCount)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default UserPlaylistCard;
