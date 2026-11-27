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

export interface MusicData {
    id: number;
    title: string;
    thumbnailUrl?: string;
    durationSeconds?: number;
    playCount: number;
    likeCount: number;
    uploadStatus: string;
    isLiked: boolean;
}

export interface MusicDataPage {
    musicEntries: MusicData[];
    totalPages: number;
}
