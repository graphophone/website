'use client';

import { MagnifyingGlass } from "phosphor-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import S3Image from "@/components/s3Image";
import { fetchSearchPage, searchDebounceMs, searchHref, suggestionLimits } from "@/lib/search";
import { formatCompactCount } from "@/lib/utils";
import type { SearchResultsPage } from "@/types/search/search";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";

const suggestionsTexts = {
    error: "Unable to load search results.",
    empty: (searchToken: string) => `Nothing found for "${searchToken}"`,
    showAll: (searchToken: string) => `Show all results for "${searchToken}"`,
    failedUser: "Failed to get user",
};

interface Suggestions {
    searchToken: string;
    page: SearchResultsPage | null;
}

interface SuggestionRowProps {
    href: string;
    imageUrl?: string | null;
    emptyImageUrl: string;
    title: string;
    subtitle: string;
    onSelect: () => void;
}

function SuggestionRow({ href, imageUrl, emptyImageUrl, title, subtitle, onSelect }: SuggestionRowProps) {
    return (
        <Link
            href={href}
            onClick={onSelect}
            className="flex min-w-0 items-center gap-3 rounded-md px-2 py-1.5 hover:bg-muted"
        >
            <div className="relative size-10 shrink-0 overflow-clip rounded-[6px]">
                {imageUrl ? (
                    <S3Image src={imageUrl} alt={title} fill={true} style={{ objectFit: "cover" }} />
                ) : (
                    <Image src={emptyImageUrl} fill={true} alt={title} />
                )}
            </div>
            <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-bold" title={title}>{title}</span>
                <span className="truncate text-xs text-foreground/50">{subtitle}</span>
            </div>
        </Link>
    );
}

function SuggestionsList({ page, onSelect }: { page: SearchResultsPage; onSelect: () => void }) {
    return (
        <>
            {page.tracks.map(track => (
                <SuggestionRow
                    key={`track-${track.id}`}
                    href={`/tracks/${track.id}`}
                    imageUrl={track.thumbnailUrl}
                    emptyImageUrl="/images/empty_thumbnail.png"
                    title={track.title}
                    subtitle={`Track • ${track.uploader?.username ?? suggestionsTexts.failedUser}`}
                    onSelect={onSelect}
                />
            ))}
            {page.playlists.map(playlist => (
                <SuggestionRow
                    key={`playlist-${playlist.id}`}
                    href={`/playlist/${playlist.id}`}
                    imageUrl={playlist.thumbnailUrl}
                    emptyImageUrl="/images/empty_thumbnail.png"
                    title={playlist.name}
                    subtitle={`Playlist • ${playlist.uploader?.username ?? suggestionsTexts.failedUser}`}
                    onSelect={onSelect}
                />
            ))}
            {page.users.map(follow => (
                <SuggestionRow
                    key={`user-${follow.user.userId}`}
                    href={`/user/${follow.user.userId}`}
                    imageUrl={follow.user.avatarUrl}
                    emptyImageUrl="/images/empty_avatar.png"
                    title={follow.user.username}
                    subtitle={follow.followsCount ?
                        `User • ${formatCompactCount(follow.followsCount.followerCount)} followers` :
                        "User"}
                    onSelect={onSelect}
                />
            ))}
        </>
    );
}

function HeaderSearch() {
    const router = useRouter();
    const pathname = usePathname();
    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [suggestions, setSuggestions] = useState<Suggestions | null>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const searchToken = search.trim();
    const page = suggestions?.searchToken === searchToken ? suggestions.page : undefined;
    const isEmpty = !!page && page.tracks.length + page.playlists.length + page.users.length === 0;

    useEffect(() => {
        if (!searchToken) {
            return;
        }

        let isCancelled = false;
        const timeout = setTimeout(async () => {
            const page = await fetchSearchPage(searchToken, suggestionLimits);
            if (!isCancelled) {
                setSuggestions({ searchToken, page });
            }
        }, searchDebounceMs);

        return () => {
            isCancelled = true;
            clearTimeout(timeout);
        };
    }, [searchToken]);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handlePointerDown = (event: PointerEvent) => {
            if (!formRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, [isOpen]);

    const close = () => setIsOpen(false);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!searchToken) {
            return;
        }
        close();
        const resultsPath = pathname.startsWith("/search") ? pathname : "/search";
        router.push(searchHref(resultsPath, searchToken));
    };

    return (
        <form ref={formRef} role="search" className="relative" onSubmit={handleSubmit}>
            <InputGroup className="w-72 bg-background">
                <InputGroupAddon>
                    <MagnifyingGlass size={16} color="var(--foreground)" />
                </InputGroupAddon>
                <InputGroupInput
                    type="search"
                    value={search}
                    onChange={event => {
                        setSearch(event.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onClick={() => setIsOpen(true)}
                    onKeyDown={event => {
                        if (event.key === "Escape") {
                            close();
                        }
                    }}
                    placeholder="Search tracks, playlists and users"
                    aria-label="Search"
                    className="placeholder:text-foreground/50"
                />
            </InputGroup>

            {isOpen && searchToken && (
                <div className="absolute left-0 top-full z-50 mt-1 flex w-96 flex-col gap-1 rounded-lg
                    bg-popover p-2 text-popover-foreground shadow-md ring-1 ring-foreground/10">
                    {page === undefined ? (
                        <div className="flex w-full justify-center py-2"><Spinner className="size-6" /></div>
                    ) : page === null ? (
                        <p className="px-2 py-1.5 text-sm text-destructive">{suggestionsTexts.error}</p>
                    ) : isEmpty ? (
                        <p className="px-2 py-1.5 text-sm">{suggestionsTexts.empty(searchToken)}</p>
                    ) : (
                        <SuggestionsList page={page} onSelect={close} />
                    )}
                    <Link
                        href={searchHref("/search", searchToken)}
                        onClick={close}
                        className="truncate rounded-md border-t px-2 py-1.5 text-sm text-primary hover:bg-muted"
                    >
                        {suggestionsTexts.showAll(searchToken)}
                    </Link>
                </div>
            )}
        </form>
    )
}

export default HeaderSearch
