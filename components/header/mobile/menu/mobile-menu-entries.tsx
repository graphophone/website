"use client"

import { useContext } from "react"
import { BellSimple, MusicNote, Playlist, SignIn, UserPlus } from "phosphor-react"
import { UserContext } from "@/context/userContext"
import { Spinner } from "@/components/ui/spinner"
import MobileMenuLink from "./mobile-menu-link"
import MobileMenuButton from "./mobile-menu-button"
import MobileProfileLink from "./mobile-profile-link"
import MobileThemeSwitch from "./mobile-theme-switch"
import MobileMoreActions from "./mobile-more-actions"

interface Props {
    onCreatePlaylist: () => void
}

function MobileMenuEntries({ onCreatePlaylist }: Props) {
    const userContext = useContext(UserContext)

    if (userContext.isLoading) {
        return (
            <div className="flex justify-center py-4">
                <Spinner className="size-6" />
            </div>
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
            <MobileMenuLink href="/upload-track">
                <MusicNote size={20} weight="fill" />
                Upload track
            </MobileMenuLink>
            <MobileMenuButton onClick={onCreatePlaylist}>
                <Playlist size={20} weight="fill" />
                Create playlist
            </MobileMenuButton>
            <MobileMenuLink href="/notifications">
                <BellSimple size={20} weight="fill" />
                Notifications
            </MobileMenuLink>
            <MobileThemeSwitch />
            <MobileMoreActions />
        </>
    )
}

export default MobileMenuEntries
