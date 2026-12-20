"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import Link from "next/link";
import React from "react";

type Props = React.ComponentProps<typeof Link> & {
  onPlay?: () => void;
};

function PlayableLink({ onPlay, onClick, ...props }: Props) {
  const isMobile = useIsMobile();

  return (
    <Link
      {...props}
      onClick={event => {
        if (isMobile && onPlay) {
          event.preventDefault();
          onPlay();
          return;
        }
        onClick?.(event);
      }}
    />
  );
}

export default PlayableLink;
