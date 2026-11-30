"use client";

import { playlistEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { EditPlaylistForm, editPlaylistSchema } from "@/types/playlist/forms";
import { toIsVisible, toVisibility } from "@/types/visibility/visibility";
import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import VisibilitySelect from "../visibilitySelect";

export interface PlaylistUpdate {
  name: string;
  isVisible: boolean;
}

interface Props {
  playlistId: number;
  name: string;
  isVisible: boolean;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onUpdated: (update: PlaylistUpdate) => void;
}

function EditPlaylistDialog({ playlistId, name, isVisible, isOpen, onOpenChange, onUpdated }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [isLoading, setIsLoading] = useState(false);
  const defaultValues: EditPlaylistForm = {
    name,
    visibility: toVisibility(isVisible),
  };

  const form = useForm<EditPlaylistForm>({
    resolver: zodResolver(editPlaylistSchema),
    defaultValues,
    mode: "onTouched",
  });

  const handleOpenChange = (isOpen: boolean) => {
    form.reset(defaultValues);
    onOpenChange(isOpen);
  };

  const handleSubmit = async (data: EditPlaylistForm) => {
    const update: PlaylistUpdate = {
      name: data.name,
      isVisible: toIsVisible(data.visibility),
    };

    setIsLoading(true);
    const response = await userContext.protectedFetch(playlistEndpoint(playlistId), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newName: update.name, isVisible: update.isVisible }),
    });
    setIsLoading(false);

    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to update playlist",
        description: "Try again later",
        type: "error",
      });
      return;
    }

    toastContext.show({
      title: "Playlist updated",
      type: "success",
    });
    onUpdated(update);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <DialogHeader>
            <DialogTitle>Edit playlist</DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-playlist-name">
                    Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="edit-playlist-name"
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

            <Controller
              name="visibility"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="edit-playlist-visibility">
                    Visibility
                  </FieldLabel>
                  <VisibilitySelect {...field} id="edit-playlist-visibility" disabled={isLoading} />
                </Field>
              )}
            />
          </FieldGroup>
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

export default EditPlaylistDialog;
