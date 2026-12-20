"use client";

import { PlayerContext } from "@/context/playerContext";
import type { BasicPlaylistData } from "@/types/playlist/playlist";
import { useContext } from "react";
import PlayableThumbnail from "../playableThumbnail";
import UsernameLink from "../user/usernameLink";
import CarouselCard from "./carouselCard";

function PlaylistCarouselCard({ playlist }: { playlist: BasicPlaylistData }) {
  const { currentPlaylistId, isPlaying, playPlaylist, togglePlay } = useContext(PlayerContext);
  const isCurrent = currentPlaylistId === playlist.id;
  const handlePlay = () => (isCurrent ? togglePlay() : void playPlaylist(playlist.id));

  return (
    <CarouselCard
      href={`/playlist/${playlist.id}`}
      title={playlist.name}
      onPlay={handlePlay}
      image={
        <PlayableThumbnail
          className="aspect-square w-full"
          thumbnailUrl={playlist.thumbnailUrl}
          alt="playlist thumbnail"
          emptyAlt="empty playlist thumbnail"
          canPlay={true}
          isPlaying={isCurrent && isPlaying}
          onPlay={handlePlay}
          isCurrent={isCurrent}
        />
      }
    >
      {playlist.uploader ? (
        <UsernameLink profile={playlist.uploader} />
      ) : (
        <span className="truncate text-xs text-foreground/50">Failed to get user</span>
      )}
    </CarouselCard>
  );
}

export default PlaylistCarouselCard;
