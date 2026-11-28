"use client";

import { playlistEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { EditPlaylistForm, editPlaylistSchema } from "@/types/playlist/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Field, FieldError } from "../ui/field";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";

interface Props {
  playlistId: number;
  name: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onRenamed: (name: string) => void;
}

function RenamePlaylistDialog({ playlistId, name, isOpen, onOpenChange, onRenamed }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<EditPlaylistForm>({
    resolver: zodResolver(editPlaylistSchema),
    defaultValues: {
      name,
    },
    mode: "onTouched",
  });

  const handleOpenChange = (isOpen: boolean) => {
    form.reset({ name });
    onOpenChange(isOpen);
  };

  const handleSubmit = async (data: EditPlaylistForm) => {
    setIsLoading(true);
    const response = await userContext.protectedFetch(playlistEndpoint(playlistId), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newName: data.name }),
    });
    setIsLoading(false);

    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to rename playlist",
        description: "Try again later",
        type: "error",
      });
      return;
    }

    toastContext.show({
      title: "Playlist renamed",
      type: "success",
    });
    onRenamed(data.name);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <DialogHeader>
            <DialogTitle>Rename playlist</DialogTitle>
          </DialogHeader>
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <Input
                  {...field}
                  aria-label="Playlist name"
                  aria-invalid={fieldState.invalid}
                  autoComplete="off"
                  disabled={isLoading}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <DialogFooter>
            <Button
              type="submit"
              className="cursor-pointer relative"
              disabled={!form.formState.isValid || !form.formState.isDirty || isLoading}
            >
              {isLoading && (
                <div className="absolute w-full h-full flex items-center justify-center">
                  <Spinner />
                </div>
              )}
              <span className={isLoading ? "opacity-0" : ""}>Save</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default RenamePlaylistDialog;
