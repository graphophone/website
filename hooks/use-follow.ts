import { toggleFollowEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { useRequireLogin } from "@/hooks/use-require-login";
import { FollowData, UserFollowData } from "@/types/user/profile";
import { useContext, useState } from "react";

export function useFollow(follow: FollowData) {
  const profile = follow.user;
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const requireLogin = useRequireLogin();
  const [followed, setFollowed] = useState<{ userId: number; isFollowed: boolean } | null>(null);
  const isFollowed = followed?.userId === profile.userId ?
    followed.isFollowed :
    follow.followsCount?.isFollowed ?? false;
  const followsCount = follow.followsCount && {
    ...follow.followsCount,
    isFollowed,
    followerCount: follow.followsCount.followerCount
      + Number(isFollowed) - Number(follow.followsCount.isFollowed),
  };
  const canFollow = userContext.user?.userId !== profile.userId;

  const toggleFollow = async () => {
    if (!requireLogin()) {
      return;
    }
    const response = await userContext.protectedFetch(toggleFollowEndpoint(profile.userId), {
      method: "PATCH",
    });
    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to follow user",
        type: "error",
      });
      return;
    }

    const { isFollowed: newIsFollowed }: UserFollowData = await response.json();
    setFollowed({ userId: profile.userId, isFollowed: newIsFollowed });
  };

  return { followsCount, isFollowed, canFollow, toggleFollow };
}
