import { searchPlaylistsEndpoint, searchTracksEndpoint, searchUsersEndpoint } from "@/constants/api";
import type { BasicPlaylistPage } from "@/types/playlist/playlist";
import type {
  SearchCursor,
  SearchEntry,
  SearchLimits,
  SearchResultsPage,
  SearchTab,
  SearchUsersPage,
} from "@/types/search/search";
import type { BasicTrackPage } from "@/types/track/track";
import { fetchPage, getPageSize } from "./pagination";

export const searchDebounceMs = 500;

export const suggestionLimits: SearchLimits = { tracks: 3, playlists: 1, users: 1 };

const allTabLimits: SearchLimits = { tracks: 10, users: 2, playlists: 2 };

const allTabShuffleTable = [0, 10, 1, 2, 12, 3, 4, 11, 5, 6, 13, 7, 8, 9];

export function getSearchLimits(tab: SearchTab): SearchLimits {
  return tab === "all" ? allTabLimits : { [tab]: getPageSize() };
}

async function fetchCategoryPage<P extends { lastId: number | null }, T>(
  endpoint: string,
  searchToken: string,
  limit: number | undefined,
  lastId: number | null | undefined,
  getItems: (page: P) => T[],
) {
  if (limit === undefined || lastId === null) {
    return { items: [] as T[], lastId: null, hasError: false };
  }
  const page = await fetchPage<P>(endpoint, { searchToken, limit, lastId });
  if (page === null) {
    return { items: [] as T[], lastId, hasError: true };
  }
  return { items: getItems(page), lastId: page.lastId, hasError: false };
}

export async function fetchSearchPage(
  searchToken: string,
  limits: SearchLimits,
  cursor?: SearchCursor,
): Promise<SearchResultsPage | null> {
  if (!searchToken) {
    return { tracks: [], users: [], playlists: [], cursor: null };
  }

  const [tracks, users, playlists] = await Promise.all([
    fetchCategoryPage(
      searchTracksEndpoint,
      searchToken,
      limits.tracks,
      cursor?.tracks,
      (page: BasicTrackPage) => page.tracks,
    ),
    fetchCategoryPage(
      searchUsersEndpoint,
      searchToken,
      limits.users,
      cursor?.users,
      (page: SearchUsersPage) => page.users,
    ),
    fetchCategoryPage(
      searchPlaylistsEndpoint,
      searchToken,
      limits.playlists,
      cursor?.playlists,
      (page: BasicPlaylistPage) => page.playlists,
    ),
  ]);
  const hasError = tracks.hasError || users.hasError || playlists.hasError;
  const itemsCount = tracks.items.length + users.items.length + playlists.items.length;
  if (hasError && itemsCount === 0) {
    return null;
  }

  const nextCursor = { tracks: tracks.lastId, users: users.lastId, playlists: playlists.lastId };
  const hasNextPage = Object.values(nextCursor).some(lastId => lastId !== null);

  return {
    tracks: tracks.items,
    users: users.items,
    playlists: playlists.items,
    cursor: hasNextPage ? nextCursor : null,
  };
}

export function toSearchEntries(page: SearchResultsPage, isShuffled: boolean): SearchEntry[] {
  const entries: SearchEntry[] = [
    ...page.tracks.map(track => ({ type: "track" as const, track })),
    ...page.users.map(follow => ({ type: "user" as const, follow })),
    ...page.playlists.map(playlist => ({ type: "playlist" as const, playlist })),
  ];
  if (!isShuffled) {
    return entries;
  }
  return allTabShuffleTable
    .filter(idx => idx < entries.length)
    .map(idx => entries[idx]);
}

export interface SearchPageProps {
  searchParams: Promise<{ q?: string | string[] }>;
}

export async function getSearchToken({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  return typeof q === "string" ? q.trim() : "";
}

export function searchHref(path: string, searchToken: string) {
  return searchToken ? `${path}?q=${encodeURIComponent(searchToken)}` : path;
}
