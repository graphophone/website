"use client";

import { markNotificationsReadEndpoint, notificationsEndpoint } from "@/constants/api";
import { NotificationsContext } from "@/context/notificationsContext";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { useCursorList } from "@/hooks/use-cursor-list";
import { isRequestError } from "@/lib/error";
import { removeDeletedNotifications } from "@/lib/notification";
import { fetchPage, getPageSize } from "@/lib/pagination";
import type { NotificationsPage } from "@/types/notification/notification";
import { useCallback, useContext } from "react";
import EmptyState from "../emptyState";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Spinner } from "../ui/spinner";
import NotificationCard from "./notificationCard";

const notificationsTexts = {
  loadError: "Unable to load notifications.",
  loadMoreError: "Unable to load more notifications.",
};

function Notifications() {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const notificationsContext = useContext(NotificationsContext);
  const fetchNotifications = useCallback(async (lastId?: number) => {
    const page = await fetchPage<NotificationsPage>(
      notificationsEndpoint,
      { limit: getPageSize(), lastId },
      userContext.protectedFetch,
    );
    return page && { items: page.notifications, cursor: page.lastId };
  }, [userContext]);
  const {
    items: notifications,
    setItems: setNotifications,
    isLoading,
    isLoadingNextPage,
    hasError,
    isEmpty,
    endOfListRef,
  } = useCursorList(fetchNotifications);

  const handleMarkAllRead = async () => {
    const response = await userContext.protectedFetch(markNotificationsReadEndpoint, {
      method: "PATCH",
    });
    if (isRequestError(response)) {
      toastContext.show({ title: "Failed to mark notifications as read", type: "error" });
      return;
    }

    setNotifications(currentNotifications => currentNotifications.map(item =>
      ({ ...item, isRead: true })));
    void notificationsContext.refreshUnreadCount();
  };

  const markRead = (notificationId: number) => {
    setNotifications(currentNotifications => currentNotifications.map(item =>
      item.notificationId === notificationId ? { ...item, isRead: true } : item));
    void notificationsContext.refreshUnreadCount();
  };

  return (
    <Card className="flex w-full flex-col gap-4.5 px-2 md:px-16">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg md:text-xl">Notifications</h1>
        <Button variant="outline" className="shrink-0 cursor-pointer" onClick={handleMarkAllRead}>
          Mark all as read
        </Button>
      </div>

      {isLoading ?
        <div className="flex w-full justify-center"><Spinner className="size-16" /></div> :
        <>
          {hasError && (
            <p className="text-sm text-destructive">
              {notifications.length === 0 ? notificationsTexts.loadError : notificationsTexts.loadMoreError}
            </p>
          )}
          {isEmpty ? (
            <EmptyState label="You don't have any notifications yet" />
          ) : (
            <>
              <div className="flex flex-col divide-y">
                {notifications.map(item => (
                  <NotificationCard
                    key={item.notificationId}
                    notification={item}
                    onMarkedRead={() => markRead(item.notificationId)}
                    onEntityDeleted={() => setNotifications(currentNotifications =>
                      removeDeletedNotifications(currentNotifications, item))}
                  />
                ))}
              </div>
              <div ref={endOfListRef} className="flex min-h-8 w-full justify-center">
                {isLoadingNextPage && <Spinner className="size-8" />}
              </div>
            </>
          )}
        </>
      }
    </Card>
  );
}

export default Notifications;
