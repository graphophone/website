"use client"

import { useContext } from "react"
import { useRouter } from "next/navigation"
import {
    ChatCircle,
    ClockCounterClockwise,
    Flag,
    Gear,
    MusicNote,
    Playlist,
    SignIn,
    SignOut,
    ThumbsUp,
    UserPlus,
    UsersThree,
} from "phosphor-react"
import { UserContext } from "@/context/userContext"
import AdminBadge from "@/components/adminBadge"
import { Spinner } from "@/components/ui/spinner"
import MobileMenuLink from "./mobile-menu-link"
import MobileMenuButton from "./mobile-menu-button"
import MobileProfileLink from "./mobile-profile-link"
import MobileThemeSwitch from "./mobile-theme-switch"

function MobileMenuEntries() {
    const router = useRouter()
    const userContext = useContext(UserContext)

    const handleLogout = async () => {
        const status = await userContext.logout()
        if (status === 200) {
            router.push("/")
        } else {
            console.log("Failed to logout")
        }
    }

    if (userContext.isLoading) {
        return (
            <div className="flex justify-center py-4">
                <Spinner className="size-6" />
            </div>
        )
    }

    if (userContext.admin !== null) {
        return (
            <>
                <div className="flex h-11 items-center px-2">
                    <AdminBadge email={userContext.admin.email} />
                </div>
                <MobileMenuLink href="/reports">
                    <Flag size={20} weight="fill" />
                    Reports
                </MobileMenuLink>
                <MobileThemeSwitch />
                <MobileMenuButton onClick={handleLogout}>
                    <span className="flex items-center gap-3 text-destructive">
                        <SignOut size={20} />
                        Logout
                    </span>
                </MobileMenuButton>
            </>
        )
    }

    if (userContext.user === null) {
        return (
            <>
                <MobileMenuLink href="/auth/login">
                    <SignIn size={20} />
                    Login
                </MobileMenuLink>
                <MobileMenuLink href="/auth/sign-up">
                    <UserPlus size={20} />
                    Sign up
                </MobileMenuLink>
                <MobileThemeSwitch />
            </>
        )
    }

    return (
        <>
            <MobileProfileLink user={userContext.user} />
            <MobileMenuButton onClick={() => router.push(`/user/${userContext.user?.userId}/tracks`)}>
                <MusicNote size={20} weight="fill" />
                Uploads
            </MobileMenuButton>
            <MobileMenuButton onClick={() => router.push(`/user/${userContext.user?.userId}/likes`)}>
                <ThumbsUp size={20} weight="fill" />
                Liked
            </MobileMenuButton>
            <MobileMenuButton onClick={() => router.push(`/user/${userContext.user?.userId}/listening-history`)}>
                <ClockCounterClockwise size={20} weight="fill" />
                Listening history
            </MobileMenuButton>
            <MobileMenuButton onClick={() => router.push(`/user/${userContext.user?.userId}/playlists`)}>
                <Playlist size={20} weight="fill" />
                Playlists
            </MobileMenuButton>
            <MobileMenuButton onClick={() => router.push(`/user/${userContext.user?.userId}/followers`)}>
                <UsersThree size={20} weight="fill" />
                Followers
            </MobileMenuButton>
            <MobileMenuButton onClick={() => router.push(`/user/${userContext.user?.userId}/comments`)}>
                <ChatCircle size={20} weight="fill" />
                Comments
            </MobileMenuButton>
            <MobileMenuButton onClick={() => router.push("/reports")}>
                <Flag size={20} weight="fill" />
                My reports
            </MobileMenuButton>
            <MobileMenuButton onClick={() => router.push("/settings/profile")}>
                <Gear size={20} weight="fill" />
                Settings
            </MobileMenuButton>
            <MobileThemeSwitch />
            <MobileMenuButton onClick={handleLogout}>
                <span className="flex items-center gap-3 text-destructive">
                    <SignOut size={20} />
                    Logout
                </span>
            </MobileMenuButton>
        </>
    )
}

export default MobileMenuEntries
