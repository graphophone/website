"use client";

import { markNotificationReadEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { cn, formatCreatedAt } from "@/lib/utils";
import type { NotificationData } from "@/types/notification/notification";
import Image from "next/image";
import { Check } from "phosphor-react";
import { useContext, useState } from "react";
import S3Image from "../s3Image";
import { Button } from "../ui/button";
import NotificationDialog from "./notificationDialog";
import NotificationText from "./notificationText";

interface Props {
  notification: NotificationData;
  onMarkedRead: () => void;
  onEntityDeleted: () => void;
}

function NotificationCard({ notification, onMarkedRead, onEntityDeleted }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { actor } = notification;

  const handleMarkRead = async () => {
    const response = await userContext.protectedFetch(
      markNotificationReadEndpoint(notification.notificationId),
      { method: "PATCH" },
    );
    if (isRequestError(response)) {
      toastContext.show({ title: "Failed to mark notification as read", type: "error" });
      return;
    }

    onMarkedRead();
  };

  return (
    <div className="relative flex items-center gap-3 py-3 text-sm">
      <button
        type="button"
        className="absolute inset-0 cursor-pointer rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        onClick={() => setIsDialogOpen(true)}
        aria-label="Open notification"
      />
      <span className="pointer-events-none relative size-8 shrink-0 overflow-clip rounded-[6px]">
        {actor?.avatarUrl ? (
          <S3Image
            src={actor.avatarUrl}
            alt={`${actor.username} avatar`}
            fill={true}
            style={{ objectFit: "cover" }}
          />
        ) : (
          <Image src="/images/empty_avatar.png" fill={true} alt="empty avatar" />
        )}
      </span>
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col [&_a]:relative",
          notification.isRead && "text-foreground/70",
        )}
      >
        <NotificationText className="truncate" notification={notification} />
        <span className="text-xs text-foreground/70">
          {formatCreatedAt(notification.createdAt)}
        </span>
      </div>
      {!notification.isRead && (
        <Button
          className="relative shrink-0 cursor-pointer text-foreground"
          variant="ghost"
          size="icon"
          onClick={handleMarkRead}
          aria-label="Mark as read"
        >
          <Check />
        </Button>
      )}
      <NotificationDialog
        notification={notification}
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onEntityDeleted={onEntityDeleted}
      />
    </div>
  );
}

export default NotificationCard;
