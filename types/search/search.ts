import { BasicPlaylistData } from "../playlist/playlist";
import { BasicTrackData } from "../track/track";
import { FollowData } from "../user/profile";

export interface SearchUsersPage {
    users: FollowData[];
    lastId: number | null;
}

export type SearchCategory = "tracks" | "users" | "playlists";

export type SearchLimits = Partial<Record<SearchCategory, number>>;

export type SearchCursor = Partial<Record<SearchCategory, number | null>>;

export interface SearchResultsPage {
    tracks: BasicTrackData[];
    users: FollowData[];
    playlists: BasicPlaylistData[];
    cursor: SearchCursor | null;
}

export type SearchEntry =
    | { type: "track"; track: BasicTrackData }
    | { type: "user"; follow: FollowData }
    | { type: "playlist"; playlist: BasicPlaylistData };

export type SearchTab = "all" | "tracks" | "playlists" | "users";
