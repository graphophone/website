"use client";

import { useCursorList } from "@/hooks/use-cursor-list";
import { fetchSearchPage, getSearchLimits, toSearchEntries } from "@/lib/search";
import type { SearchCursor, SearchEntry, SearchTab } from "@/types/search/search";
import { useCallback } from "react";
import EmptyState from "../emptyState";
import TrackCard from "../track/trackCard";
import UserCard from "../user/userCard";
import UserPlaylistCard from "../user/userPlaylistCard";
import { Spinner } from "../ui/spinner";

const searchTexts = {
  noSearchToken: "Type something to search for tracks, playlists and users.",
  error: "Unable to load search results.",
  empty: {
    all: (searchToken: string) => `Nothing found for "${searchToken}"`,
    tracks: (searchToken: string) => `No tracks found for "${searchToken}"`,
    playlists: (searchToken: string) => `No playlists found for "${searchToken}"`,
    users: (searchToken: string) => `No users found for "${searchToken}"`,
  },
};

function entryKey(entry: SearchEntry) {
  switch (entry.type) {
    case "track":
      return `track-${entry.track.id}`;
    case "user":
      return `user-${entry.follow.user.userId}`;
    case "playlist":
      return `playlist-${entry.playlist.id}`;
  }
}

function SearchEntryCard({ entry, onDeleted }: { entry: SearchEntry; onDeleted: () => void }) {
  switch (entry.type) {
    case "track":
      return <TrackCard track={entry.track} onDeleted={onDeleted} />;
    case "user":
      return <UserCard follow={entry.follow} />;
    case "playlist":
      return <UserPlaylistCard playlist={entry.playlist} onDeleted={onDeleted} />;
  }
}

interface Props {
  searchToken: string;
  tab: SearchTab;
}

function SearchResults({ searchToken, tab }: Props) {
  const fetchPage = useCallback(async (cursor?: SearchCursor) => {
    const page = await fetchSearchPage(searchToken, getSearchLimits(tab), cursor);
    if (page === null) {
      return null;
    }
    return { items: toSearchEntries(page, tab === "all"), cursor: page.cursor };
  }, [searchToken, tab]);
  const {
    items,
    setItems,
    isLoading,
    isLoadingNextPage,
    hasError,
    isEmpty,
    endOfListRef,
  } = useCursorList(fetchPage);

  const removeEntry = (entry: SearchEntry) => {
    setItems(currentItems => currentItems.filter(item => item !== entry));
  };

  if (!searchToken) {
    return <EmptyState label={searchTexts.noSearchToken} />;
  }

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  return (
    <div className="flex w-full grow flex-col">
      {hasError && <p className="text-sm text-destructive">{searchTexts.error}</p>}
      {isEmpty ? (
        <EmptyState label={searchTexts.empty[tab](searchToken)} />
      ) : (
        <>
          <div className="flex flex-col divide-y">
            {items.map((entry, i) => (
              <SearchEntryCard
                key={`${entryKey(entry)}-${i}`}
                entry={entry}
                onDeleted={() => removeEntry(entry)}
              />
            ))}
          </div>
          <div ref={endOfListRef} className="flex min-h-8 w-full justify-center">
            {isLoadingNextPage && <Spinner className="size-8" />}
          </div>
        </>
      )}
    </div>
  );
}

export default SearchResults;
