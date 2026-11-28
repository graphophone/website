import { BasicMusicData } from "../music/music";
import { BasicUserData } from "../user/profile";

export interface CommentData {
    commentId: number;
    content: string;
    likeCount: number;
    isLiked: boolean;
    createdAt: number;
    commenter: BasicUserData | null;
    music: BasicMusicData | null;
}

export interface CommentsPage {
    totalPages: number;
    comments: CommentData[];
}

export interface CommentLikeData {
    isLiked: boolean;
}