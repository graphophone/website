import { BasicMusicData } from "../music/music";
import { BasicUserData } from "../user/profile";

export interface BasicPlaylistData {
    id: number;
    name: string;
    uploader: BasicUserData | null;
    thumbnailUrl?: string;
}

export interface PlaylistMusicPage {
    music: BasicMusicData[];
    lastId: number | null;
}

export interface PlaylistMembershipData {
    isAdded: boolean;
}