"use client";

import { commentEndpoint, createCommentEndpoint, trackCommentsEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { useCursorList } from "@/hooks/use-cursor-list";
import { useRequireLogin } from "@/hooks/use-require-login";
import { withLike } from "@/lib/comment";
import { isRequestError } from "@/lib/error";
import { fetchPage, getPageSize } from "@/lib/pagination";
import type { CommentData, CommentsPage } from "@/types/comment/comment";
import { commentSchema, type CommentForm } from "@/types/comment/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useContext, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import EmptyState from "../emptyState";
import CommentCard from "./commentCard";
import UserChip from "../user/userChip";
import { Field, FieldError } from "../ui/field";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import { SubmitButton } from "../formActions";

const commentsTexts = {
  loadError: "Unable to load comments.",
  loadMoreError: "Unable to load more comments.",
  empty: "No comments yet.",
};

const scrollToComment = (element: HTMLDivElement | null) => {
  element?.scrollIntoView({ block: "center" });
};

interface Props {
  trackId: number;
  commentId?: number;
}

function TrackComments({ trackId, commentId }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const requireLogin = useRequireLogin();
  const form = useForm<CommentForm>({
    resolver: zodResolver(commentSchema),
    defaultValues: {
      content: "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const fetchLinkedComment = useCallback(async () => {
    if (!commentId) {
      return null;
    }
    const response = await userContext.protectedFetch(commentEndpoint(commentId), {
      method: "GET",
    });
    if (isRequestError(response)) {
      return null;
    }
    const comment: CommentData = await response.json();
    return comment.track?.id === Number(trackId) ? comment : null;
  }, [userContext, trackId, commentId]);
  const fetchComments = useCallback(async (lastId?: number) => {
    const [page, linkedComment] = await Promise.all([
      fetchPage<CommentsPage>(
        trackCommentsEndpoint(trackId),
        { limit: getPageSize(), lastId },
        userContext.protectedFetch,
      ),
      lastId === undefined ? fetchLinkedComment() : null,
    ]);
    if (page === null) {
      return null;
    }
    const comments = page.comments.filter(item => item.commentId !== commentId);
    return {
      items: linkedComment ? [linkedComment, ...comments] : comments,
      cursor: page.lastId,
    };
  }, [userContext, trackId, commentId, fetchLinkedComment]);
  const {
    items: comments,
    setItems: setComments,
    isLoading,
    isLoadingNextPage,
    hasError,
    isEmpty,
    endOfListRef,
    reload,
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

  const handleCommentSubmit = async ({ content }: CommentForm) => {
    if (!requireLogin()) {
      return;
    }

    setIsSubmittingComment(true);
    const response = await userContext.protectedFetch(createCommentEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackId: Number(trackId), content }),
    });

    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to add comment",
        description: "Try again later",
        type: "error",
      });
      setIsSubmittingComment(false);
      return;
    }

    form.reset();
    await reload();
    setIsSubmittingComment(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={form.handleSubmit(handleCommentSubmit)}>
        <Controller
          name="content"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex gap-2">
                <Input
                  {...field}
                  aria-label="Comment"
                  aria-invalid={fieldState.invalid}
                  placeholder="Add a comment"
                  className="text-foreground placeholder:text-foreground/60"
                  disabled={isSubmittingComment}
                />
                <SubmitButton isLoading={isSubmittingComment}>Comment</SubmitButton>
              </div>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </form>

      {isLoading ?
        <div className="flex w-full justify-center"><Spinner className="size-8" /></div> :
        <div className="flex flex-col">
          {hasError && (
            <p className="text-sm text-destructive">
              {comments.length === 0 ? commentsTexts.loadError : commentsTexts.loadMoreError}
            </p>
          )}
          {isEmpty ? (
            <EmptyState label={commentsTexts.empty} />
          ) : (
            <>
              <div className="flex flex-col divide-y">
                {comments.map(item => (
                  <div key={item.commentId} ref={item.commentId === commentId ? scrollToComment : undefined}>
                    <CommentCard
                      comment={item}
                      header={item.commenter ?
                        <UserChip profile={item.commenter} /> :
                        <span className="text-sm text-foreground/50">Failed to get user</span>
                      }
                      isOwner={item.commenter !== null && userContext.user?.userId === item.commenter.userId}
                      onUpdated={content => updateComment(item.commentId, content)}
                      onLikeToggled={isLiked => toggleCommentLike(item.commentId, isLiked)}
                      onDeleted={() => removeComment(item.commentId)}
                    />
                  </div>
                ))}
              </div>
              <div ref={endOfListRef} className="flex min-h-8 w-full justify-center">
                {isLoadingNextPage && <Spinner className="size-8" />}
              </div>
            </>
          )}
        </div>
      }
    </div>
  );
}

export default TrackComments;
