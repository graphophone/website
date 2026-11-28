import { MusicEntry } from "../music/music";
import { BasicProfile } from "../user/profile";

export interface PlaylistEntry {
    id: number;
    name: string;
    uploader: BasicProfile | null;
    thumbnailId?: string;
}

export interface PlaylistMusicEntry extends Omit<MusicEntry, "id"> {
    playlistMusicId: number;
    musicId: number;
}
