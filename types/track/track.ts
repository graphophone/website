import { CategoryData } from "../category/category";
import { BasicUserData } from "../user/profile";

export interface BasicTrackData {
    id: number;
    title: string;
    thumbnailUrl?: string;
    durationSeconds?: number;
    playCount: number;
    likeCount: number;
    uploadStatus: string;
    isLiked: boolean;
    uploader: BasicUserData | null;
}

export interface FullTrackData extends BasicTrackData {
    description?: string;
    categories: CategoryData[];
    createdAt: number;
}

export interface BasicTrackPage {
    tracks: BasicTrackData[];
    totalPages: number;
}

export interface TrackLikeData {
    isLiked: boolean;
}