"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import { Pause, Play } from "phosphor-react";
import { buttonVariants } from "./ui/button";
import S3Image from "./s3Image";

interface Props {
  thumbnailUrl?: string;
  alt: string;
  emptyAlt: string;
  canPlay: boolean;
  isPlaying: boolean;
  onPlay: () => void;
  isCurrent: boolean;
  className?: string;
}

function PlayableThumbnail({
  thumbnailUrl,
  alt,
  emptyAlt,
  canPlay,
  isPlaying,
  onPlay,
  isCurrent,
  className,
}: Props) {
  const image = thumbnailUrl ? (
    <S3Image
      src={thumbnailUrl}
      alt={alt}
      fill={true}
      style={{ objectFit: "cover" }}
    />
  ) : (
    <Image src="/images/empty_thumbnail.png" fill={true} alt={emptyAlt} />
  );

  if (!canPlay) {
    return (
      <div className={cn("relative shrink-0 overflow-clip rounded-[6px]", className)}>
        {image}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={cn(
        "group/thumbnail relative shrink-0 cursor-pointer overflow-clip rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
      onClick={onPlay}
      aria-label={isPlaying ? "Pause" : "Play"}
    >
      {image}
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center bg-white/50 transition-opacity",
          !isCurrent && "opacity-0 group-hover/thumbnail:opacity-100 group-focus-visible/thumbnail:opacity-100",
        )}
      >
        <span
          className={cn(
            buttonVariants({ size: "icon-lg" }),
            "size-1/2 max-h-16 max-w-16 rounded-full group-hover/thumbnail:bg-primary/80",
          )}
        >
          {isPlaying ?
            <Pause className="size-1/2" weight="fill" /> :
            <Play className="size-1/2" weight="fill" />
          }
        </span>
      </span>
    </button>
  );
}

export default PlayableThumbnail;
