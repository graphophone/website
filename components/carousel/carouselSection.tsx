"use client";

import { useCarouselItems } from "@/hooks/use-carousel-items";
import React from "react";
import Carousel from "./carousel";

interface Props<T> {
  title: string;
  endpoint: string;
  renderItem: (item: T) => React.ReactNode;
}

function CarouselSection<T>({ title, endpoint, renderItem }: Props<T>) {
  const { items } = useCarouselItems<T>(endpoint);

  if (items.length === 0) {
    return null;
  }

  return <Carousel title={title}>{items.map(renderItem)}</Carousel>;
}

export default CarouselSection;
