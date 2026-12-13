"use client";

import { togglePlaylistLikeEndpoint } from "@/constants/api";
import { PlayerContext } from "@/context/playerContext";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { useRequireLogin } from "@/hooks/use-require-login";
import { isRequestError } from "@/lib/error";
import type { BasicPlaylistData, PlaylistLikeData } from "@/types/playlist/playlist";
import { useContext, useState } from "react";
import PlayableThumbnail from "../playableThumbnail";
import PlayableLink from "../playableLink";
import PrivateBadge from "../privateBadge";
import PlaylistActionsRow from "../playlist/playlistActionsRow";
import PlaylistMenu from "../playlist/playlistMenu";
import UserChip from "./userChip";
import UsernameLink from "./usernameLink";

interface Props {
  playlist: BasicPlaylistData;
  onDeleted: () => void;
}

function UserPlaylistCard({ playlist: initialPlaylist, onDeleted }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const requireLogin = useRequireLogin();
  const { currentPlaylistId, isPlaying, playPlaylist, togglePlay } = useContext(PlayerContext);
  const [playlist, setPlaylist] = useState(initialPlaylist);
  const isCurrent = currentPlaylistId === playlist.id;
  const isOwner = !!playlist.uploader && userContext.user?.userId === playlist.uploader.userId;
  const handlePlay = () => (isCurrent ? togglePlay() : void playPlaylist(playlist.id));

  const handleLike = async () => {
    if (!requireLogin()) {
      return;
    }
    const response = await userContext.protectedFetch(togglePlaylistLikeEndpoint(playlist.id), {
      method: "PATCH",
    });
    if (isRequestError(response)) {
      toastContext.show({ title: "Failed to like playlist", type: "error" });
      return;
    }

    const { isLiked }: PlaylistLikeData = await response.json();
    setPlaylist(currentPlaylist => ({
      ...currentPlaylist,
      isLiked,
      likeCount: currentPlaylist.likeCount + Number(isLiked) - Number(currentPlaylist.isLiked),
    }));
  };

  return (
    <div className="w-full py-3 md:py-4">
      <div className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-3 gap-y-1 md:gap-x-4 md:gap-y-2">
        <PlayableThumbnail
          className="row-span-2 size-20 md:size-32"
          thumbnailUrl={playlist.thumbnailUrl}
          alt="playlist thumbnail"
          emptyAlt="empty playlist thumbnail"
          canPlay={true}
          isPlaying={isCurrent && isPlaying}
          onPlay={handlePlay}
          isCurrent={isCurrent}
        />

        <div className="flex min-w-0 flex-col gap-0.5 md:gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <PlayableLink
              href={`/playlist/${playlist.id}`}
              className="min-w-0 flex-1 truncate text-lg font-bold hover:brightness-75 md:text-xl"
              title={playlist.name}
              onPlay={handlePlay}
            >
              {playlist.name}
            </PlayableLink>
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
          {playlist.uploader ? (
            <>
              <UsernameLink className="md:hidden" profile={playlist.uploader} />
              <UserChip className="hidden md:flex" profile={playlist.uploader} />
            </>
          ) : (
            <span className="text-xs text-foreground/50 md:text-sm">Failed to get user</span>
          )}
        </div>

        <PlaylistActionsRow
          className="self-end"
          tracksCount={playlist.tracksCount}
          totalDurationSeconds={playlist.totalDurationSeconds}
          isLiked={playlist.isLiked}
          playCount={playlist.playCount}
          likeCount={playlist.likeCount}
          onLike={handleLike}
        />
      </div>
    </div>
  );
}

export default UserPlaylistCard;
