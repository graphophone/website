"use client";

import type { BasicPlaylistData } from "@/types/playlist/playlist";
import Image from "next/image";
import Link from "next/link";
import S3Image from "../s3Image";
import UserChip from "./userChip";

function UserPlaylistCard({ playlist }: { playlist: BasicPlaylistData }) {
  return (
    <div className="w-full py-3 md:py-4">
      <div className="flex w-full min-w-0 items-start gap-3 md:gap-4">
        <Link
          href={`/playlist/${playlist.id}`}
          className="relative size-20 shrink-0 overflow-clip rounded-[6px] md:size-36"
        >
          {playlist.thumbnailUrl ? (
            <S3Image
              src={playlist.thumbnailUrl}
              alt="playlist thumbnail"
              fill={true}
              style={{ objectFit: "cover" }}
            />
          ) : (
            <Image src="/images/empty_thumbnail.png" fill={true} alt="empty playlist thumbnail" />
          )}
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Link
            href={`/playlist/${playlist.id}`}
            className="truncate text-lg font-bold hover:brightness-75 md:text-xl"
            title={playlist.name}
          >
            {playlist.name}
          </Link>
          {playlist.uploader ?
            <UserChip profile={playlist.uploader} /> :
            <span className="text-sm text-foreground/50">Failed to get user</span>
          }
        </div>
      </div>
    </div>
  );
}

export default UserPlaylistCard;
