"use client";

import { PlayerContext } from "@/context/playerContext";
import type { BasicTrackData } from "@/types/track/track";
import { useContext } from "react";
import PlayableThumbnail from "../playableThumbnail";
import UsernameLink from "../user/usernameLink";
import CarouselCard from "./carouselCard";

function TrackCarouselCard({ track }: { track: BasicTrackData }) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = useContext(PlayerContext);
  const isCurrent = currentTrack?.id === track.id;

  return (
    <CarouselCard
      href={`/tracks/${track.id}`}
      title={track.title}
      image={
        <PlayableThumbnail
          className="aspect-square w-full"
          thumbnailUrl={track.thumbnailUrl}
          alt="track thumbnail"
          emptyAlt="empty track thumbnail"
          canPlay={track.uploadStatus === "uploaded"}
          isPlaying={isCurrent && isPlaying}
          onPlay={() => (isCurrent ? togglePlay() : void playTrack(track))}
        />
      }
    >
      {track.uploader ? (
        <UsernameLink profile={track.uploader} />
      ) : (
        <span className="truncate text-xs text-foreground/50">Failed to get user</span>
      )}
    </CarouselCard>
  );
}

export default TrackCarouselCard;
