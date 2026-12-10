"use client";

import { UserContext } from "@/context/userContext";
import { withLike } from "@/lib/comment";
import type { CommentData } from "@/types/comment/comment";
import Link from "next/link";
import { useContext, useState } from "react";
import CommentCard from "../track/commentCard";

interface Props {
  comment: CommentData;
  onDeleted: () => void;
}

function CommentActionCard({ comment: initialComment, onDeleted }: Props) {
  const userContext = useContext(UserContext);
  const [comment, setComment] = useState(initialComment);
  const isOwner = !!comment.commenter && userContext.user?.userId === comment.commenter.userId;

  return (
    <CommentCard
      comment={comment}
      header={comment.track && (
        <Link
          href={`/tracks/${comment.track.id}`}
          className="min-w-0 truncate font-bold hover:brightness-75"
          title={comment.track.title}
        >
          {comment.track.title}
        </Link>
      )}
      isDateHidden
      isOwner={isOwner}
      onUpdated={content => setComment(currentComment => ({ ...currentComment, content }))}
      onLikeToggled={isLiked => setComment(currentComment => withLike(currentComment, isLiked))}
      onDeleted={onDeleted}
    />
  );
}

export default CommentActionCard;
