"use client"

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import CreatePlaylistDialog from '@/components/playlist/createPlaylistDialog'
import { useRouter } from 'next/navigation'
import { MusicNote, Playlist, Plus } from 'phosphor-react'
import { useState } from 'react'

function AddAction() {
    const router = useRouter();
    const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger render={
                    <Button variant="link" className="cursor-pointer" aria-label="Add">
                        <Plus color="var(--foreground)" size={16} weight="bold" />
                    </Button>
                } />

                <DropdownMenuContent className="w-50 rounded-[6px]" align="end">
                    <DropdownMenuGroup>
                        <DropdownMenuItem
                            className="w-full flex gap-4 items-center cursor-pointer
                                rounded-[6px] hover:bg-primary-foreground"
                            onClick={() => router.push('/upload-track')}
                        >
                            <MusicNote weight="fill" />
                            <span className="text-sm">Upload track</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className="w-full flex gap-4 items-center cursor-pointer
                                rounded-[6px] hover:bg-primary-foreground"
                            onClick={() => setIsCreatePlaylistOpen(true)}
                        >
                            <Playlist weight="fill" />
                            <span className="text-sm">Create playlist</span>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
            <CreatePlaylistDialog
                isOpen={isCreatePlaylistOpen}
                onOpenChange={setIsCreatePlaylistOpen}
            />
        </>
    )
}

export default AddAction
