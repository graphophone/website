"use client";

import { formatCompactCount } from "@/lib/utils";
import type { FollowData } from "@/types/user/profile";
import Image from "next/image";
import Link from "next/link";
import S3Image from "../s3Image";
import CarouselCard from "./carouselCard";

function UserCarouselCard({ follow }: { follow: FollowData }) {
  const { user, followsCount } = follow;

  return (
    <CarouselCard
      href={`/user/${user.userId}`}
      title={user.username}
      image={
        <Link
          href={`/user/${user.userId}`}
          className="relative aspect-square w-full shrink-0 overflow-clip rounded-[6px]"
        >
          {user.avatarUrl ? (
            <S3Image
              src={user.avatarUrl}
              alt={`${user.username} avatar`}
              fill={true}
              style={{ objectFit: "cover" }}
            />
          ) : (
            <Image src="/images/empty_avatar.png" fill={true} alt="empty avatar" />
          )}
        </Link>
      }
    >
      {followsCount && (
        <span className="truncate text-xs text-foreground/60">
          {formatCompactCount(followsCount.followerCount)} followers
        </span>
      )}
    </CarouselCard>
  );
}

export default UserCarouselCard;
