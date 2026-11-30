import { CategoryData } from "../category/category";
import { BasicUserData } from "../user/profile";

export type TrackUploadStatus =
    | "audio_not_uploaded"
    | "waiting_for_processing"
    | "processing_started"
    | "uploaded"
    | "upload_failed";

export interface BasicTrackData {
    id: number;
    title: string;
    thumbnailUrl?: string;
    durationSeconds?: number;
    playCount: number;
    likeCount: number;
    uploadStatus: TrackUploadStatus;
    isLiked: boolean;
    isVisible: boolean;
    uploader: BasicUserData | null;
}

export interface FullTrackData extends BasicTrackData {
    description?: string;
    categories: CategoryData[];
    createdAt: number;
}

export interface BasicTrackPage {
    tracks: BasicTrackData[];
    lastId: number | null;
}

export interface TrackLikeData {
    isLiked: boolean;
}