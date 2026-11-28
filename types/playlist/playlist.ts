import { BasicTrackData } from "../track/track";
import { BasicUserData } from "../user/profile";

export interface BasicPlaylistData {
    id: number;
    name: string;
    uploader: BasicUserData | null;
    thumbnailUrl?: string;
}

export interface PlaylistTrackPage {
    tracks: BasicTrackData[];
    lastId: number | null;
}

export interface PlaylistMembershipData {
    isAdded: boolean;
}