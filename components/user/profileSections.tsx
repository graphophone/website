"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const profileSections = [
  { label: 'All', href: '' },
  { label: 'Tracks', href: 'tracks' },
  { label: 'Playlists', href: 'playlists' },
  { label: 'Likes', href: 'likes' },
  { label: 'Comments', href: 'comments' },
  { label: 'About', href: 'about' },
];

function UserProfileSections({ userId }: { userId: number }) {
  const pathname = usePathname();
  const currentSection = pathname
    .slice(`/user/${userId}/`.length)
    .split('/').at(0)!;

  return (
    <div className="w-full flex items-center md:px-16 border-y">
      {profileSections.map((section, i) => (
        <Link
          href={`/user/${userId}/${section.href}`}
          className={`flex-1 md:flex-none text-center py-2 px-4 ${currentSection === section.href ?
            'border-primary border-b-2' : 'hover:border-primary/25 hover:border-b-2'}`}
          key={i}
        >
          {section.label}
        </Link>
      ))}
    </div>
  )
}

export default UserProfileSections