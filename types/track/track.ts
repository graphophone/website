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
    isBanned: boolean;
    uploader: BasicUserData | null;
    createdAt: number;
}

export interface FullTrackData extends BasicTrackData {
    description?: string;
    categories: CategoryData[];
}

export interface BasicTrackPage {
    tracks: BasicTrackData[];
    lastId: number | null;
}

export interface BanReasonData {
    category: string;
    reason: string;
}

export interface TrackLikeData {
    isLiked: boolean;
}