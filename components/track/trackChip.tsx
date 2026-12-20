"use client";

import { cn } from "@/lib/utils";
import type { BasicTrackData } from "@/types/track/track";
import Image from "next/image";
import Link from "next/link";
import S3Image from "../s3Image";

interface Props {
  track: BasicTrackData;
  className?: string;
}

function TrackChip({ track, className }: Props) {
  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <Link
        href={`/tracks/${track.id}`}
        className="relative size-8 shrink-0 overflow-clip rounded-[6px]"
      >
        {track.thumbnailUrl ? (
          <S3Image
            src={track.thumbnailUrl}
            alt="track thumbnail"
            fill={true}
            style={{ objectFit: "cover" }}
          />
        ) : (
          <Image src="/images/empty_thumbnail.png" fill={true} alt="empty track thumbnail" />
        )}
      </Link>
      <Link
        href={`/tracks/${track.id}`}
        className="min-w-0 truncate font-bold hover:brightness-75"
        title={track.title}
      >
        {track.title}
      </Link>
    </div>
  );
}

export default TrackChip;
