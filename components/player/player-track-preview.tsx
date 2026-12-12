"use client";

import { cn } from "@/lib/utils";
import type { BasicTrackData } from "@/types/track/track";
import { Heart, ListPlus } from "phosphor-react";
import PlayableThumbnail from "../playableThumbnail";
import { Button } from "../ui/button";

interface Props {
  track: BasicTrackData | null;
  className?: string;
}

function PlayerTrackPreview({ track, className }: Props) {
  return (
    <div className={cn("bg-card md:hidden", className)} aria-hidden={true} inert={true}>
      {track && (
        <div className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 p-2">
          <PlayableThumbnail
            className="row-span-2 size-14"
            thumbnailUrl={track.thumbnailUrl}
            alt="track thumbnail"
            emptyAlt="empty track thumbnail"
            canPlay={true}
            isPlaying={false}
            onPlay={() => {}}
            isCurrent={true}
          />
          <div className="col-span-2 flex min-w-0 items-center justify-between gap-3">
            <span className="truncate text-sm font-bold">{track.title}</span>
            {track.uploader && (
              <span className="max-w-[40%] shrink-0 truncate text-xs text-foreground/60">
                {track.uploader.username}
              </span>
            )}
          </div>
          <input className="min-w-0 accent-primary" type="range" min={0} max={1} value={0} disabled={true} readOnly={true} />
          <div className="flex items-center gap-2">
            <Button className="text-foreground" variant="outline" size="icon">
              <Heart
                className={track.isLiked ? "fill-red-500 text-red-500" : undefined}
                weight={track.isLiked ? "fill" : "regular"}
              />
            </Button>
            <Button className="text-foreground" variant="outline" size="icon">
              <ListPlus />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default PlayerTrackPreview;
