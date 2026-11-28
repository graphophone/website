import { BasicProfile } from "../user/profile";

export interface PlaylistData {
    id: number;
    name: string;
    uploader: BasicProfile | null;
    thumbnailId?: string;
}
