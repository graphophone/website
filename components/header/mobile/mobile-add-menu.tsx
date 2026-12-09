"use client"

import Link from "next/link"
import { useState } from "react"
import { MusicNote, Playlist, Plus, X } from "phosphor-react"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import CreatePlaylistDialog from "@/components/playlist/createPlaylistDialog"

function MobileAddMenu() {
    const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false)

    return (
        <>
            <Sheet>
                <SheetTrigger
                    render={<Button variant="ghost" size="icon" className="size-12 cursor-pointer" aria-label="Add" />}
                >
                    <Plus size={28} color="var(--foreground)" weight="bold" />
                </SheetTrigger>

                <SheetContent side="bottom" showCloseButton={false} className="text-sm">
                    <SheetHeader className="flex-row items-center justify-between px-4">
                        <SheetTitle className="text-base font-bold">Create</SheetTitle>
                        <SheetClose
                            render={<Button variant="ghost" size="icon" className="cursor-pointer" aria-label="Close" />}
                        >
                            <X size={20} color="var(--foreground)" />
                        </SheetClose>
                    </SheetHeader>

                    <div className="grid grid-cols-2 gap-3 px-4 pb-6">
                        <SheetClose
                            nativeButton={false}
                            render={<Link href="/upload-track" />}
                            className="flex h-28 cursor-pointer flex-col items-center justify-center gap-2
                                rounded-lg bg-secondary text-base font-medium"
                        >
                            <MusicNote size={36} color="var(--primary)" weight="fill" />
                            Upload track
                        </SheetClose>
                        <SheetClose
                            onClick={() => setIsCreatePlaylistOpen(true)}
                            className="flex h-28 cursor-pointer flex-col items-center justify-center gap-2
                                rounded-lg bg-secondary text-base font-medium"
                        >
                            <Playlist size={36} color="var(--primary)" weight="fill" />
                            Create playlist
                        </SheetClose>
                    </div>
                </SheetContent>
            </Sheet>
            <CreatePlaylistDialog
                isOpen={isCreatePlaylistOpen}
                onOpenChange={setIsCreatePlaylistOpen}
            />
        </>
    )
}

export default MobileAddMenu
