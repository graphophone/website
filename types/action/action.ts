import { CommentData } from "../comment/comment";
import { BasicPlaylistData } from "../playlist/playlist";
import { BasicTrackData } from "../track/track";
import { BasicUserData, FollowData } from "../user/profile";
import type { ReactNode } from "react";

type RecentActionData =
    | { type: "track_upload" | "track_like"; data: BasicTrackData }
    | { type: "playlist_creation" | "playlist_like"; data: BasicPlaylistData }
    | { type: "comment_creation"; data: CommentData }
    | { type: "follow"; data: FollowData };

export type RecentAction = RecentActionData & {
    id: number;
    createdAt: number;
    user: BasicUserData | null;
};

export type RecentActionsCursor = Record<string, number | null>;

export interface RecentActionsPage {
    actions: RecentAction[];
    cursor: RecentActionsCursor | null;
}

export interface ActionsSection {
    id: string;
    actionsBefore: number;
    content: ReactNode;
}

export type ActionsEntry =
    | { type: "action"; action: RecentAction }
    | { type: "section"; section: ActionsSection };
