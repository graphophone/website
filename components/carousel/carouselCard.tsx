import Link from "next/link";
import React from "react";

interface Props {
  href: string;
  title: string;
  image: React.ReactNode;
  children?: React.ReactNode;
}

function CarouselCard({ href, title, image, children }: Props) {
  return (
    <div className="flex w-32 shrink-0 snap-start flex-col gap-1 md:w-44">
      {image}
      <Link
        href={href}
        className="truncate text-sm font-bold hover:brightness-75 md:text-base"
        title={title}
      >
        {title}
      </Link>
      {children}
    </div>
  );
}

export default CarouselCard;
