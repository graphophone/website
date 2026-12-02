"use client"

import { BasicUserData } from '@/types/user/profile'
import S3Image from '../s3Image'
import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface Props {
  profile: BasicUserData;
  className?: string;
}

function UserChip({ profile, className }: Props) {
  return (
    <div className={cn("w-fit flex items-center gap-2", className)}>
      <Link href={`/user/${profile.userId}`}>
        <div className="flex justify-center items-center rounded-[6px] overflow-clip relative w-8 h-8">
          { profile.avatarUrl ?
            <S3Image
              src={profile.avatarUrl}
              alt="user avatar"
              fill={true}
              style={{objectFit: "cover"}}
            /> :
            <Image
              src="/images/empty_avatar.png"
              fill={true}
              alt="empty avatar"
            />
          }
        </div>
      </Link>
      <Link
        href={`/user/${profile.userId}`}
        className="w-max hover:brightness-75"
      >
        {profile.username}
      </Link>
    </div>
  )
}

export default UserChip
