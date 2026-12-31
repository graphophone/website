"use client";

import { UserContext } from "@/context/userContext";
import { useCursorList } from "@/hooks/use-cursor-list";
import { fetchPage } from "@/lib/pagination";
import { useCallback, useContext } from "react";

const carouselSize = 15;

export function useCarouselItems<T>(endpoint: string) {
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

  return { items, isLoading };
}
