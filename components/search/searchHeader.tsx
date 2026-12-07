"use client";

import { searchDebounceMs, searchHref } from "@/lib/search";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MagnifyingGlass } from "phosphor-react";
import { useEffect, useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";

const searchSections = [
  { label: "All", href: "/search" },
  { label: "Tracks", href: "/search/tracks" },
  { label: "Playlists", href: "/search/playlists" },
  { label: "Users", href: "/search/users" },
];

function SearchPageInput({ searchToken }: { searchToken: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(searchToken);
  const [urlSearchToken, setUrlSearchToken] = useState(searchToken);
  const [requestedSearchToken, setRequestedSearchToken] = useState(searchToken);
  const nextSearchToken = search.trim();

  if (searchToken !== urlSearchToken) {
    setUrlSearchToken(searchToken);
    if (searchToken !== requestedSearchToken) {
      setRequestedSearchToken(searchToken);
      setSearch(searchToken);
    }
  }

  useEffect(() => {
    if (nextSearchToken === searchToken) {
      return;
    }
    const timeout = setTimeout(() => {
      setRequestedSearchToken(nextSearchToken);
      router.replace(searchHref(pathname, nextSearchToken));
    }, searchDebounceMs);
    return () => clearTimeout(timeout);
  }, [router, pathname, nextSearchToken, searchToken]);

  return (
    <InputGroup className="h-9 bg-background md:hidden">
      <InputGroupAddon>
        <MagnifyingGlass size={16} color="var(--foreground)" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={search}
        onChange={event => setSearch(event.target.value)}
        autoFocus={!searchToken}
        placeholder="Search tracks, playlists and users"
        aria-label="Search"
        className="placeholder:text-foreground/50"
      />
    </InputGroup>
  );
}

function SearchHeader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchToken = searchParams.get("q")?.trim() ?? "";

  return (
    <>
      <div className="w-full px-4 pt-4 pb-3 md:px-16">
        <SearchPageInput searchToken={searchToken} />
        <h1 className="hidden truncate text-lg md:block md:text-xl">
          {searchToken ? <>Search results for <b>&quot;{searchToken}&quot;</b></> : "Search"}
        </h1>
      </div>

      <div className="w-full flex items-center md:px-16 border-y overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {searchSections.map(section => (
          <Link
            href={searchHref(section.href, searchToken)}
            className={`flex-1 md:flex-none whitespace-nowrap text-center py-2 px-4 ${pathname === section.href ?
              'border-primary border-b-2' : 'hover:border-primary/25 hover:border-b-2'}`}
            key={section.href}
          >
            {section.label}
          </Link>
        ))}
      </div>
    </>
  );
}

export default SearchHeader;
