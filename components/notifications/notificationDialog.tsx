"use client";

import { formatCreatedAt } from "@/lib/utils";
import type { NotificationData } from "@/types/notification/notification";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import NotificationEntity from "./notificationEntity";
import NotificationText from "./notificationText";

interface Props {
  notification: NotificationData;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onEntityDeleted: () => void;
}

function NotificationDialog({ notification, isOpen, onOpenChange, onEntityDeleted }: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Notification</DialogTitle>
          <DialogDescription className="text-sm text-foreground">
            <NotificationText notification={notification} />
          </DialogDescription>
        </DialogHeader>
        <span className="text-xs text-foreground/70">
          {formatCreatedAt(notification.createdAt)}
        </span>
        <NotificationEntity notification={notification} onEntityDeleted={onEntityDeleted} />
      </DialogContent>
    </Dialog>
  );
}

export default NotificationDialog;
