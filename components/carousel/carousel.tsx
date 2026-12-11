"use client";

import { CaretLeft, CaretRight } from "phosphor-react";
import React, { useRef } from "react";
import { Button } from "../ui/button";

interface Props {
  title: string;
  children: React.ReactNode;
}

function Carousel({ title, children }: Props) {
  const itemsRef = useRef<HTMLDivElement>(null);

  const scrollItems = (direction: 1 | -1) => {
    const items = itemsRef.current;
    items?.scrollBy({ left: direction * items.clientWidth, behavior: "smooth" });
  };

  return (
    <section className="flex w-full min-w-0 flex-col gap-3 py-3 md:gap-4 md:py-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="truncate text-lg font-bold">{title}</h2>
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <Button
            className="cursor-pointer text-foreground"
            variant="outline"
            size="icon"
            onClick={() => scrollItems(-1)}
            aria-label={`Previous: ${title}`}
          >
            <CaretLeft />
          </Button>
          <Button
            className="cursor-pointer text-foreground"
            variant="outline"
            size="icon"
            onClick={() => scrollItems(1)}
            aria-label={`Next: ${title}`}
          >
            <CaretRight />
          </Button>
        </div>
      </div>
      <div
        ref={itemsRef}
        className="flex w-full snap-x gap-3 overflow-x-auto md:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </section>
  );
}

export default Carousel;
