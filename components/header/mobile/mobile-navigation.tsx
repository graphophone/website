"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useContext } from "react"
import { BellSimple, House, MagnifyingGlass } from "phosphor-react"
import { UserContext } from "@/context/userContext"
import { Button } from "@/components/ui/button"
import UnreadCountBadge from "@/components/notifications/unreadCountBadge"
import MobileAddMenu from "./mobile-add-menu"
import MobileMenu from "./menu/mobile-menu"

interface LinkProps {
    href: string
    label: string
    children: React.ReactNode
}

function MobileNavigationLink({ href, label, children }: LinkProps) {
    return (
        <Button
            variant="ghost"
            size="icon"
            className="size-12 cursor-pointer"
            aria-label={label}
            nativeButton={false}
            render={<Link href={href} />}
        >
            {children}
        </Button>
    )
}

function MobileNavigation() {
    const pathname = usePathname()
    const userContext = useContext(UserContext)
    const isHome = pathname === "/"
    const isSearch = pathname.startsWith("/search")
    const isNotifications = pathname === "/notifications"

    return (
        <nav className="w-full flex md:hidden items-center justify-around
            h-16 border-t bg-muted-foreground">
            <MobileNavigationLink href="/" label="Home">
                <House
                    size={28}
                    color={isHome ? "var(--primary)" : "var(--foreground)"}
                    weight={isHome ? "fill" : "regular"}
                />
            </MobileNavigationLink>

            <MobileNavigationLink href="/search" label="Search">
                <MagnifyingGlass
                    size={28}
                    color={isSearch ? "var(--primary)" : "var(--foreground)"}
                    weight={isSearch ? "fill" : "regular"}
                />
            </MobileNavigationLink>

            {userContext.user && (
                <>
                    <MobileAddMenu />

                    <MobileNavigationLink href="/notifications" label="Notifications">
                        <span className="relative flex">
                            <BellSimple
                                size={28}
                                color={isNotifications ? "var(--primary)" : "var(--foreground)"}
                                weight={isNotifications ? "fill" : "regular"}
                            />
                            <UnreadCountBadge />
                        </span>
                    </MobileNavigationLink>
                </>
            )}

            <MobileMenu />
        </nav>
    )
}

export default MobileNavigation
