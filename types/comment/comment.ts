import { BasicTrackData } from "../track/track";
import { BasicUserData } from "../user/profile";

export interface CommentData {
    commentId: number;
    content: string;
    likeCount: number;
    isLiked: boolean;
    createdAt: number;
    commenter: BasicUserData | null;
    track: BasicTrackData | null;
}

export interface CommentsPage {
    comments: CommentData[];
    lastId: number | null;
}

export interface CommentLikeData {
    isLiked: boolean;
}