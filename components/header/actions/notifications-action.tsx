"use client"

import { BellSimple } from 'phosphor-react';
import Link from 'next/link';
import UnreadCountBadge from '@/components/notifications/unreadCountBadge';

function NotificationsAction() {
    return (
        <Link
            href="/notifications"
            className="w-full h-full flex justify-center items-center"
            aria-label="Notifications"
        >
            <span className="relative flex">
                <BellSimple color="var(--foreground)" weight="fill" size={16} />
                <UnreadCountBadge />
            </span>
        </Link>
    )
}

export default NotificationsAction
