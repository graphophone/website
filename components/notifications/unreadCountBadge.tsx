"use client";

import { NotificationsContext } from "@/context/notificationsContext";
import { useContext } from "react";

const maxShownCount = 9;

function UnreadCountBadge() {
  const { unreadCount } = useContext(NotificationsContext);

  if (unreadCount === 0) {
    return null;
  }

  return (
    <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] leading-none font-bold text-white">
      {unreadCount > maxShownCount ? `${maxShownCount}+` : unreadCount}
    </span>
  );
}

export default UnreadCountBadge;
