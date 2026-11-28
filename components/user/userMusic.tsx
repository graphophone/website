"use client";

import { userMusicEndpoint } from "@/constants/api";
import { UserContext, type IUserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { BasicMusicData, BasicMusicPage } from "@/types/music/music";
import type { BasicUserData } from "@/types/user/profile";
import { useContext, useEffect, useRef, useState } from "react";
import MusicCard from "../music/musicCard";
import { Spinner } from "../ui/spinner";

async function fetchUserMusicPage(
  userContext: IUserContext,
  userId: number,
  pageNumber: number,
) {
  const response = await userContext.protectedFetch(userMusicEndpoint(userId, pageNumber), {
    method: "GET",
  });
  if (isRequestError(response)) {
    throw new Error();
  }
  return await response.json() as BasicMusicPage;
}

function UserMusic({ profile }: { profile: BasicUserData }) {
  const userContext = useContext(UserContext);
  const [music, setMusic] = useState<BasicMusicData[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNextPage, setIsLoadingNextPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endOfListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchUserMusicPage(userContext, profile.userId, 1);
        setMusic(data.music);
        setTotalPages(data.totalPages);
      } catch {
        setError("Unable to load this user's music.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [userContext, profile.userId]);

  useEffect(() => {
    const endOfList = endOfListRef.current;
    if (!endOfList) {
      return;
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || isLoading || isLoadingNextPage || pageNumber >= totalPages) {
        return;
      }

      (async () => {
        setIsLoadingNextPage(true);
        try {
          const data = await fetchUserMusicPage(userContext, profile.userId, pageNumber + 1);
          setMusic(currentMusic => [...currentMusic, ...data.music]);
          setTotalPages(data.totalPages);
          setPageNumber(currentPage => currentPage + 1);
          setError(null);
        } catch {
          setError("Unable to load more music.");
        } finally {
          setIsLoadingNextPage(false);
        }
      })();
    });
    observer.observe(endOfList);
    return () => observer.disconnect();
  }, [isLoading, isLoadingNextPage, pageNumber, totalPages, userContext, profile.userId]);

  const removeMusic = (musicId: number) => {
    setMusic(currentMusic => currentMusic.filter(item => item.id !== musicId));
  };

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  return (
    <div className="flex w-full flex-col">
      {error && <p className="text-sm text-destructive">{error}</p>}
      {music.length === 0 && !error ? (
        <p>{profile.username} hasn&apos;t uploaded any music yet</p>
      ) : (
        <>
          <div className="flex flex-col divide-y">
            {music.map(item => (
              <MusicCard key={item.id} music={item} onDeleted={() => removeMusic(item.id)} />
            ))}
          </div>
          <div ref={endOfListRef} className="flex min-h-8 w-full justify-center">
            {isLoadingNextPage && <Spinner className="size-8" />}
          </div>
        </>
      )}
    </div>
  );
}

export default UserMusic;
