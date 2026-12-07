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
import { isRequestError } from "./error";

export const searchDebounceMs = 500;

export const suggestionLimits: SearchLimits = { tracks: 3, playlists: 1, users: 1 };

export const searchTabLimits: Record<SearchTab, SearchLimits> = {
  all: { tracks: 10, users: 2, playlists: 2 },
  tracks: { tracks: 10 },
  playlists: { playlists: 10 },
  users: { users: 10 },
};

const allTabShuffleTable = [0, 10, 1, 2, 12, 3, 4, 11, 5, 6, 13, 7, 8, 9];

type SearchEndpoint = (searchToken: string, limit: number, lastId?: number) => string;

function categoryEndpoint(
  endpoint: SearchEndpoint,
  searchToken: string,
  limit?: number,
  lastId?: number | null,
) {
  if (limit === undefined || lastId === null) {
    return null;
  }
  return endpoint(searchToken, limit, lastId);
}

async function fetchCategoryPage<P extends { lastId: number | null }, T>(
  endpoint: string | null,
  getItems: (page: P) => T[],
) {
  if (endpoint === null) {
    return { items: [] as T[], lastId: null };
  }
  const response = await fetch(endpoint, { method: "GET" }).catch(() => null);
  if (response === null || isRequestError(response)) {
    return null;
  }
  const page = await response.json() as P;
  return { items: getItems(page), lastId: page.lastId };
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
      categoryEndpoint(searchTracksEndpoint, searchToken, limits.tracks, cursor?.tracks),
      (page: BasicTrackPage) => page.tracks,
    ),
    fetchCategoryPage(
      categoryEndpoint(searchUsersEndpoint, searchToken, limits.users, cursor?.users),
      (page: SearchUsersPage) => page.users,
    ),
    fetchCategoryPage(
      categoryEndpoint(searchPlaylistsEndpoint, searchToken, limits.playlists, cursor?.playlists),
      (page: BasicPlaylistPage) => page.playlists,
    ),
  ]);
  if (tracks === null || users === null || playlists === null) {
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
