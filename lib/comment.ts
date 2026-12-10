import type { CommentData } from "@/types/comment/comment";

export function withLike<T extends CommentData>(comment: T, isLiked: boolean): T {
  return {
    ...comment,
    isLiked,
    likeCount: comment.likeCount + Number(isLiked) - Number(comment.isLiked),
  };
}
