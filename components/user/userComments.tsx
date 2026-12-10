"use client";

import { userCommentsEndpoint } from "@/constants/api";
import { UserContext } from "@/context/userContext";
import { useCursorList } from "@/hooks/use-cursor-list";
import { withLike } from "@/lib/comment";
import { fetchPage, getPageSize } from "@/lib/pagination";
import type { CommentsPage } from "@/types/comment/comment";
import type { BasicUserData } from "@/types/user/profile";
import Link from "next/link";
import { useCallback, useContext } from "react";
import CommentCard from "../track/commentCard";
import { Spinner } from "../ui/spinner";

const commentsTexts = {
  loadError: "Unable to load this user's comments.",
  loadMoreError: "Unable to load more comments.",
};

function UserComments({ profile }: { profile: BasicUserData }) {
  const userContext = useContext(UserContext);
  const isOwner = userContext.user?.userId === profile.userId;
  const fetchComments = useCallback(async (lastId?: number) => {
    const page = await fetchPage<CommentsPage>(
      userCommentsEndpoint(profile.userId),
      { limit: getPageSize(), lastId },
      userContext.protectedFetch,
    );
    return page && { items: page.comments, cursor: page.lastId };
  }, [userContext, profile.userId]);
  const {
    items: comments,
    setItems: setComments,
    isLoading,
    isLoadingNextPage,
    hasError,
    isEmpty,
    endOfListRef,
  } = useCursorList(fetchComments);

  const updateComment = (commentId: number, content: string) => {
    setComments(currentComments => currentComments.map(item =>
      item.commentId === commentId ? { ...item, content } : item));
  };

  const toggleCommentLike = (commentId: number, isLiked: boolean) => {
    setComments(currentComments => currentComments.map(item =>
      item.commentId === commentId ? withLike(item, isLiked) : item));
  };

  const removeComment = (commentId: number) => {
    setComments(currentComments => currentComments.filter(item => item.commentId !== commentId));
  };

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  return (
    <div className="flex w-full flex-col">
      {hasError && (
        <p className="text-sm text-destructive">
          {comments.length === 0 ? commentsTexts.loadError : commentsTexts.loadMoreError}
        </p>
      )}
      {isEmpty ? (
        <p>{profile.username} hasn&apos;t left any comments yet</p>
      ) : (
        <>
          <div className="flex flex-col divide-y">
            {comments.map(item => (
              <CommentCard
                key={item.commentId}
                comment={item}
                header={item.track && (
                  <Link
                    href={`/tracks/${item.track.id}`}
                    className="min-w-0 truncate font-bold hover:brightness-75"
                    title={item.track.title}
                  >
                    {item.track.title}
                  </Link>
                )}
                isOwner={isOwner}
                onUpdated={content => updateComment(item.commentId, content)}
                onLikeToggled={isLiked => toggleCommentLike(item.commentId, isLiked)}
                onDeleted={() => removeComment(item.commentId)}
              />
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

export default UserComments;
