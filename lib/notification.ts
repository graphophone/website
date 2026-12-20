import type { NotificationData } from "@/types/notification/notification";

export const notificationDescriptions: Record<NotificationData["notificationType"], string> = {
  track_like: "liked your track",
  playlist_like: "liked your playlist",
  comment: "commented on your track",
  follow: "followed you",
};

export function removeDeletedNotifications(notifications: NotificationData[], deleted: NotificationData) {
  switch (deleted.notificationType) {
    case "track_like":
    case "comment": {
      const trackId = deleted.track.id;
      return notifications.filter(item => item.track?.id !== trackId);
    }
    case "playlist_like": {
      const playlistId = deleted.playlist.id;
      return notifications.filter(item => item.playlist?.id !== playlistId);
    }
    case "follow":
      return notifications.filter(item => item !== deleted);
  }
}
