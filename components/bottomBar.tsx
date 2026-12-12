"use client";

import { BOTTOM_BAR_HEIGHT_VAR } from "@/constants/layout";
import { useEffect, useRef } from "react";
import AudioPlayer from "./player/audio-player";
import MobileNavigation from "./header/mobile/mobile-navigation";

function BottomBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) {
      return;
    }

    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.setProperty(BOTTOM_BAR_HEIGHT_VAR, `${bar.offsetHeight}px`);
    });
    observer.observe(bar);

    return () => {
      observer.disconnect();
      root.style.removeProperty(BOTTOM_BAR_HEIGHT_VAR);
    };
  }, []);

  return (
    <div ref={barRef} className="sticky bottom-0 z-50">
      <AudioPlayer />
      <MobileNavigation />
    </div>
  );
}

export default BottomBar;
