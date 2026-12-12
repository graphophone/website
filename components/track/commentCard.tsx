"use client";

import { commentEndpoint, toggleCommentLikeEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { useRequireLogin } from "@/hooks/use-require-login";
import { isRequestError } from "@/lib/error";
import { formatCompactCount, formatCreatedAt } from "@/lib/utils";
import type { CommentData, CommentLikeData } from "@/types/comment/comment";
import { commentSchema, type CommentForm } from "@/types/comment/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useContext, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { DotsThree, Heart, Pencil, Trash } from "phosphor-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Field, FieldError } from "../ui/field";
import { Textarea } from "../ui/textarea";
import ConfirmDialog from "../confirmDialog";
import { FormActions, ResetButton, SubmitButton } from "../formActions";

interface Props {
  comment: CommentData;
  header: React.ReactNode;
  isDateHidden?: boolean;
  isOwner: boolean;
  onUpdated: (content: string) => void;
  onLikeToggled: (isLiked: boolean) => void;
  onDeleted: () => void;
}

function CommentCard({
  comment,
  header,
  isDateHidden = false,
  isOwner,
  onUpdated,
  onLikeToggled,
  onDeleted,
}: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const requireLogin = useRequireLogin();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const form = useForm<CommentForm>({
    resolver: zodResolver(commentSchema),
    defaultValues: {
      content: comment.content,
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const handleEdit = () => {
    form.reset({ content: comment.content });
    setIsEditing(true);
  };

  const handleReset = () => {
    form.reset({ content: comment.content });
    setIsEditing(false);
  };

  const handleSave = async ({ content }: CommentForm) => {
    if (content === comment.content) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    const response = await userContext.protectedFetch(commentEndpoint(comment.commentId), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newContent: content }),
    });
    setIsSaving(false);

    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to edit comment",
        description: "Try again later",
        type: "error",
      });
      return;
    }

    onUpdated(content);
    setIsEditing(false);
  };

  const handleLike = async () => {
    if (!requireLogin()) {
      return;
    }
    const response = await userContext.protectedFetch(toggleCommentLikeEndpoint(comment.commentId), {
      method: "PATCH",
    });

    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to like comment",
        type: "error",
      });
      return;
    }

    const { isLiked }: CommentLikeData = await response.json();
    onLikeToggled(isLiked);
  };

  const handleDelete = async () => {
    const response = await userContext.protectedFetch(commentEndpoint(comment.commentId), {
      method: "DELETE",
    });

    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to delete comment",
        description: "Try again later",
        type: "error",
      });
      return;
    }

    onDeleted();
  };

  return (
    <div className="flex flex-col gap-2 py-3">
      <div className="flex items-center justify-between gap-2">
        {header}
        <div className="flex items-center gap-2">
          {!isDateHidden && (
            <span className="text-xs text-foreground/70">
              {formatCreatedAt(comment.createdAt)}
            </span>
          )}
          <Button
            className="shrink-0 cursor-pointer text-foreground"
            variant="ghost"
            size="sm"
            onClick={handleLike}
            aria-label={comment.isLiked ? "Liked" : "Like"}
          >
            <Heart
              className={comment.isLiked ? "fill-red-500 text-red-500" : undefined}
              weight={comment.isLiked ? "fill" : "regular"}
            />
            {formatCompactCount(comment.likeCount)}
          </Button>
          {isOwner && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    className="shrink-0 cursor-pointer text-foreground"
                    variant="ghost"
                    size="icon"
                    aria-label="Comment options"
                  />
                }
              >
                <DotsThree />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleEdit}>
                  <Pencil />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}>
                  <Trash />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {isEditing ?
        <form onSubmit={form.handleSubmit(handleSave)}>
          <Controller
            name="content"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <Textarea
                  {...field}
                  aria-label="Comment"
                  aria-invalid={fieldState.invalid}
                  className="text-sm text-foreground"
                  disabled={isSaving}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <FormActions>
            <SubmitButton isLoading={isSaving}>Save</SubmitButton>
            <ResetButton onReset={handleReset} disabled={isSaving} />
          </FormActions>
        </form> :
        <p className="text-sm [overflow-wrap:anywhere] whitespace-pre-wrap">{comment.content}</p>
      }

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Delete this comment?"
        description="The comment will be removed permanently."
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default CommentCard;
