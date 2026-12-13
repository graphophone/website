"use client";

import { formatTotalDuration } from "@/lib/units";
import { cn, formatCompactCount } from "@/lib/utils";
import { Heart, PlayCircle } from "phosphor-react";
import { Button } from "../ui/button";

interface Props {
  tracksCount: number;
  totalDurationSeconds: number;
  isLiked: boolean;
  playCount: number;
  likeCount: number;
  onLike: () => void;
  className?: string;
}

function PlaylistActionsRow({
  tracksCount,
  totalDurationSeconds,
  isLiked,
  playCount,
  likeCount,
  onLike,
  className,
}: Props) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-foreground", className)}>
      <Button
        className="shrink-0 cursor-pointer text-foreground"
        variant="outline"
        onClick={onLike}
        aria-label={isLiked ? "Liked" : "Like"}
      >
        <Heart
          className={isLiked ? "fill-red-500 text-red-500" : undefined}
          weight={isLiked ? "fill" : "regular"}
        />
        <span className="hidden md:inline">{isLiked ? "Liked" : "Like"}</span>
      </Button>
      <span className="flex items-center gap-1 text-foreground/70">
        {tracksCount} tracks
        {" • "}
        <PlayCircle />
        {formatCompactCount(playCount)}
        {" • "}
        <Heart />
        {formatCompactCount(likeCount)}
        {" • "}
        {formatTotalDuration(totalDurationSeconds)}
      </span>
    </div>
  );
}

export default PlaylistActionsRow;
