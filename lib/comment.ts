import type { CommentData } from "@/types/comment/comment";

export function withoutDuplicates<T extends CommentData>(currentComments: T[], newComments: T[]) {
  const currentIds = new Set(currentComments.map(item => item.commentId));
  return newComments.filter(item => !currentIds.has(item.commentId));
}

export function withLike<T extends CommentData>(comment: T, isLiked: boolean): T {
  return {
    ...comment,
    isLiked,
    likeCount: comment.likeCount + Number(isLiked) - Number(comment.isLiked),
  };
}
