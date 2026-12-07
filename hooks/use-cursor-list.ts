"use client";

import { useEffect, useRef, useState } from "react";

export interface CursorPage<T, C> {
  items: T[];
  cursor: C | null;
}

export function useCursorList<T, C>(fetchPage: (cursor?: C) => Promise<CursorPage<T, C> | null>) {
  const [items, setItems] = useState<T[]>([]);
  const [cursor, setCursor] = useState<C | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [hasError, setHasError] = useState(false);
  const endOfListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isCancelled = false;

    (async () => {
      const page = await fetchPage();
      if (isCancelled) {
        return;
      }
      if (page === null) {
        setHasError(true);
      } else {
        setItems(page.items);
        setCursor(page.cursor);
      }
      setIsLoading(false);
    })();

    return () => {
      isCancelled = true;
    };
  }, [fetchPage]);

  useEffect(() => {
    const endOfList = endOfListRef.current;
    if (!endOfList || isLoading || isLoadingNextPage || hasError || cursor === null) {
      return;
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) {
        return;
      }
      observer.disconnect();

      (async () => {
        setIsLoadingNextPage(true);
        const page = await fetchPage(cursor);
        if (page === null) {
          setHasError(true);
        } else {
          setItems(currentItems => [...currentItems, ...page.items]);
          setCursor(page.cursor);
        }
        setIsLoadingNextPage(false);
      })();
    });
    observer.observe(endOfList);
    return () => observer.disconnect();
  }, [fetchPage, isLoading, isLoadingNextPage, hasError, cursor]);

  return { items, setItems, isLoading, isLoadingNextPage, hasError, endOfListRef };
}
