"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface CursorPage<T, C> {
  items: T[];
  cursor: C | null;
}

export function useCursorList<T, C = number>(fetchPage: (cursor?: C) => Promise<CursorPage<T, C> | null>) {
  const [items, setItems] = useState<T[]>([]);
  const [cursor, setCursor] = useState<C | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [hasError, setHasError] = useState(false);
  const endOfListRef = useRef<HTMLDivElement>(null);
  const listVersionRef = useRef(0);
  const isEmpty = items.length === 0 && cursor === null && !hasError;
  const isEnded = cursor === null || hasError;

  const replaceList = useCallback((page: CursorPage<T, C> | null) => {
    listVersionRef.current++;
    setHasError(page === null);
    if (page !== null) {
      setItems(page.items);
      setCursor(page.cursor);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    (async () => {
      const page = await fetchPage();
      if (isCancelled) {
        return;
      }
      replaceList(page);
      setIsLoading(false);
    })();

    return () => {
      isCancelled = true;
    };
  }, [fetchPage, replaceList]);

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
        const listVersion = listVersionRef.current;
        setIsLoadingNextPage(true);
        const page = await fetchPage(cursor);
        if (listVersion === listVersionRef.current) {
          if (page === null) {
            setHasError(true);
          } else {
            setItems(currentItems => [...currentItems, ...page.items]);
            setCursor(page.cursor);
          }
        }
        setIsLoadingNextPage(false);
      })();
    });
    observer.observe(endOfList);
    return () => observer.disconnect();
  }, [fetchPage, isLoading, isLoadingNextPage, hasError, cursor]);

  const reload = async () => {
    replaceList(await fetchPage());
  };

  return { items, setItems, isLoading, isLoadingNextPage, hasError, isEmpty, isEnded, endOfListRef, reload };
}
