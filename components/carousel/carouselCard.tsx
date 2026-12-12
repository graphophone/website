import React from "react";
import PlayableLink from "../playableLink";

interface Props {
  href: string;
  title: string;
  image: React.ReactNode;
  onPlay?: () => void;
  children?: React.ReactNode;
}

function CarouselCard({ href, title, image, onPlay, children }: Props) {
  return (
    <div className="flex w-32 shrink-0 snap-start flex-col gap-1 md:w-44">
      {image}
      <PlayableLink
        href={href}
        className="truncate text-sm font-bold hover:brightness-75 md:text-base"
        title={title}
        onPlay={onPlay}
      >
        {title}
      </PlayableLink>
      {children}
    </div>
  );
}

export default CarouselCard;
