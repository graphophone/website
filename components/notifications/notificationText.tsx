"use client";

import { notificationDescriptions } from "@/lib/notification";
import type { NotificationData } from "@/types/notification/notification";
import Link from "next/link";

const linkClassName = "font-bold hover:brightness-75";

interface Props {
  notification: NotificationData;
  className?: string;
}

function NotificationEntityLink({ notification }: { notification: NotificationData }) {
  switch (notification.notificationType) {
    case "track_like":
    case "comment":
      return (
        <Link href={`/tracks/${notification.track.id}`} className={linkClassName}>
          {notification.track.title}
        </Link>
      );
    case "playlist_like":
      return (
        <Link href={`/playlist/${notification.playlist.id}`} className={linkClassName}>
          {notification.playlist.name}
        </Link>
      );
    case "follow":
      return null;
  }
}

function NotificationText({ notification, className }: Props) {
  return (
    <span className={className}>
      {notification.actor ? (
        <Link href={`/user/${notification.actor.userId}`} className={linkClassName}>
          {notification.actor.username}
        </Link>
      ) : (
        <span className="font-bold">Someone</span>
      )}
      {" "}
      {notificationDescriptions[notification.notificationType]}
      {" "}
      <NotificationEntityLink notification={notification} />
    </span>
  );
}

export default NotificationText;
