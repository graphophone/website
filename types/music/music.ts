import { CategoryData } from "../category/category";
import { BasicProfile } from "../user/profile";

export interface FullMusicData {
    id: number;
    title: string;
    description?: string;
    thumbnailUrl?: string;
    durationSeconds?: number;
    playCount: number;
    likeCount: number;
    isLiked: boolean,
    uploader: BasicProfile | null;
    categories: CategoryData[];
    uploadStatus: string;
    createdAt: number,
}

export interface MusicEntry {
    id: number;
    title: string;
    thumbnailUrl?: string;
    durationSeconds?: number;
    playCount: number;
    likeCount: number;
    uploadStatus: string;
    isLiked: boolean;
    uploader: BasicProfile | null;
}

export interface MusicDataPage {
    musicEntries: MusicEntry[];
    totalPages: number;
}
