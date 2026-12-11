"use client";

import { UserContext } from "@/context/userContext";
import { useCursorList } from "@/hooks/use-cursor-list";
import { fetchPage } from "@/lib/pagination";
import React, { useCallback, useContext } from "react";
import { Spinner } from "../ui/spinner";
import Carousel from "./carousel";

const carouselSize = 15;

interface Props<T> {
  title: string;
  endpoint: string;
  renderItem: (item: T) => React.ReactNode;
}

function CarouselSection<T>({ title, endpoint, renderItem }: Props<T>) {
  const userContext = useContext(UserContext);
  const fetchItems = useCallback(async () => {
    const items = await fetchPage<T[]>(
      endpoint,
      { limit: carouselSize },
      userContext.protectedFetch,
    );
    return items && { items, cursor: null };
  }, [userContext, endpoint]);
  const { items, isLoading } = useCursorList(fetchItems);

  if (isLoading) {
    return <div className="flex w-full justify-center py-3 md:py-4"><Spinner className="size-16" /></div>;
  }

  if (items.length === 0) {
    return null;
  }

  return <Carousel title={title}>{items.map(renderItem)}</Carousel>;
}

export default CarouselSection;
