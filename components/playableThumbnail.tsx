"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import { Pause, Play } from "phosphor-react";
import { Button } from "./ui/button";
import S3Image from "./s3Image";

interface Props {
  thumbnailUrl?: string;
  alt: string;
  emptyAlt: string;
  canPlay: boolean;
  isPlaying: boolean;
  onPlay: () => void;
  className?: string;
}

function PlayableThumbnail({
  thumbnailUrl,
  alt,
  emptyAlt,
  canPlay,
  isPlaying,
  onPlay,
  className,
}: Props) {
  return (
    <div className={cn("relative shrink-0 overflow-clip rounded-[6px]", className)}>
      {thumbnailUrl ? (
        <S3Image
          src={thumbnailUrl}
          alt={alt}
          fill={true}
          style={{ objectFit: "cover" }}
        />
      ) : (
        <Image src="/images/empty_thumbnail.png" fill={true} alt={emptyAlt} />
      )}
      {canPlay && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50">
          <Button
            size="icon-lg"
            className="size-1/2 max-h-16 max-w-16 cursor-pointer rounded-full"
            onClick={onPlay}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ?
              <Pause className="size-1/2" weight="fill" /> :
              <Play className="size-1/2" weight="fill" />
            }
          </Button>
        </div>
      )}
    </div>
  );
}

export default PlayableThumbnail;
