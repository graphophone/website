"use client";

import { userFollowersEndpoint, userFollowingsEndpoint } from "@/constants/api";
import { UserContext } from "@/context/userContext";
import { useCursorList } from "@/hooks/use-cursor-list";
import { fetchPage, getPageSize } from "@/lib/pagination";
import type { BasicUserData, FollowsPage } from "@/types/user/profile";
import { useCallback, useContext } from "react";
import EmptyState from "../emptyState";
import UserCard from "./userCard";
import { Card } from "../ui/card";
import { Spinner } from "../ui/spinner";
import Link from "next/link";

type FollowsType = "followers" | "followings";

const followsTexts = {
  followers: {
    title: "Followers of",
    error: "Unable to load this user's followers.",
    empty: (username: string) => `${username} doesn't have any followers yet`,
  },
  followings: {
    title: "Followings of",
    error: "Unable to load this user's followings.",
    empty: (username: string) => `${username} isn't following anyone yet`,
  },
};

function UserFollows({ profile, type }: { profile: BasicUserData; type: FollowsType }) {
  const userContext = useContext(UserContext);
  const texts = followsTexts[type];
  const fetchFollows = useCallback(async (lastId?: number) => {
    const endpoint = type === "followers" ? userFollowersEndpoint : userFollowingsEndpoint;
    const page = await fetchPage<FollowsPage>(
      endpoint(profile.userId),
      { limit: getPageSize(), lastId },
      userContext.protectedFetch,
    );
    return page && { items: page.follows, cursor: page.lastId };
  }, [userContext, type, profile.userId]);
  const {
    items: follows,
    isLoading,
    isLoadingNextPage,
    hasError,
    isEmpty,
    endOfListRef,
  } = useCursorList(fetchFollows);

  return (
    <Card className="flex w-full flex-col gap-4.5 px-2 md:px-16">
      <h1 className="text-lg md:text-xl">
        {texts.title}{" "}
        <Link href={`/user/${profile.userId}`} className="font-bold hover:brightness-75">
          {profile.username}
        </Link>
      </h1>

      {isLoading ?
        <div className="flex w-full justify-center"><Spinner className="size-16" /></div> :
        <>
          {hasError && <p className="text-sm text-destructive">{texts.error}</p>}
          {isEmpty ? (
            <EmptyState label={texts.empty(profile.username)} />
          ) : (
            <>
              <div className="flex flex-col divide-y">
                {follows.map(item => (
                  <UserCard key={item.user.userId} follow={item} />
                ))}
              </div>
              <div ref={endOfListRef} className="flex min-h-8 w-full justify-center">
                {isLoadingNextPage && <Spinner className="size-8" />}
              </div>
            </>
          )}
        </>
      }
    </Card>
  );
}

export default UserFollows;
