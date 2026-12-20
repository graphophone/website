import { BasicPlaylistData } from "../playlist/playlist";
import { BasicTrackData } from "../track/track";
import { BasicUserData } from "../user/profile";

type NotificationEntityData =
    | { notificationType: "track_like" | "comment"; track: BasicTrackData; playlist: null }
    | { notificationType: "playlist_like"; track: null; playlist: BasicPlaylistData }
    | { notificationType: "follow"; track: null; playlist: null };

export type NotificationData = NotificationEntityData & {
    notificationId: number;
    isRead: boolean;
    createdAt: number;
    actor: BasicUserData | null;
};

export interface NotificationsPage {
    notifications: NotificationData[];
    lastId: number | null;
}

export interface UnreadCountData {
    unreadCount: number;
}
