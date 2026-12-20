"use client"

import { unreadNotificationsCountEndpoint } from "@/constants/api";
import { isRequestError } from "@/lib/error";
import { UnreadCountData } from "@/types/notification/notification";
import React, { createContext, useContext, useEffect, useEffectEvent, useState } from "react";
import { UserContext } from "./userContext";

const unreadCountRefreshMs = 120 * 1000;

export interface INotificationsContext {
    unreadCount: number;
    refreshUnreadCount: () => Promise<void>;
}

export const NotificationsContext = createContext<INotificationsContext>({
    unreadCount: 0,
    refreshUnreadCount: function (): Promise<void> {
        throw new Error("Function not implemented.");
    },
})

export function NotificationsContextProvider({ children }: { children: React.ReactNode }) {
    const userContext = useContext(UserContext);
    const [unreadCount, setUnreadCount] = useState(0);
    const userId = userContext.user?.userId;

    const requestUnreadCount = async () => {
        const res = await userContext.protectedFetch(unreadNotificationsCountEndpoint, {
            method: "GET",
        });
        if (isRequestError(res)) {
            return null;
        }
        const data: UnreadCountData = await res.json();
        return data.unreadCount;
    }

    const refreshUnreadCount = async () => {
        const count = await requestUnreadCount();
        if (count !== null) {
            setUnreadCount(count);
        }
    }

    const getUnreadCount = useEffectEvent(requestUnreadCount);

    useEffect(() => {
        if (userId === undefined) {
            return;
        }
        const refresh = async () => {
            const count = await getUnreadCount();
            if (count !== null) {
                setUnreadCount(count);
            }
        };
        void refresh();
        const interval = setInterval(refresh, unreadCountRefreshMs);
        return () => clearInterval(interval);
    }, [userId]);

    return (
        <NotificationsContext.Provider value={{
            unreadCount: userId === undefined ? 0 : unreadCount,
            refreshUnreadCount,
        }}>
            {children}
        </NotificationsContext.Provider>
    )
}
