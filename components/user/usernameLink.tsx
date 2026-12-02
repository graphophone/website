"use client";

import { cn } from "@/lib/utils";
import type { BasicUserData } from "@/types/user/profile";
import Link from "next/link";

interface Props {
  profile: BasicUserData;
  className?: string;
}

function UsernameLink({ profile, className }: Props) {
  return (
    <Link
      href={`/user/${profile.userId}`}
      className={cn("min-w-0 truncate text-xs text-foreground/60 hover:brightness-75", className)}
      title={profile.username}
    >
      {profile.username}
    </Link>
  );
}

export default UsernameLink;
