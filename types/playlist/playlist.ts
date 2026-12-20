import { BasicTrackData } from "../track/track";
import { BasicUserData } from "../user/profile";

export interface BasicPlaylistData {
    id: number;
    name: string;
    uploader: BasicUserData | null;
    thumbnailUrl?: string;
    tracksCount: number;
    totalDurationSeconds: number;
    playCount: number;
    likeCount: number;
    isLiked: boolean;
    isVisible: boolean;
    createdAt: number;
}

export interface BasicPlaylistPage {
    playlists: BasicPlaylistData[];
    lastId: number | null;
}

export interface PlaylistTrackPage {
    tracks: BasicTrackData[];
    lastId: number | null;
}

export interface PlaylistMembershipData {
    isAdded: boolean;
}

export interface PlaylistForTrackData {
    id: number;
    name: string;
    thumbnailUrl?: string;
    isVisible: boolean;
    isAdded: boolean;
}

export interface PlaylistLikeData {
    isLiked: boolean;
}