"use client";

import { createPlaylistEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { PlaylistForm, playlistSchema } from "@/types/playlist/forms";
import { toIsVisible } from "@/types/visibility/visibility";
import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import VisibilitySelect from "../visibilitySelect";

const defaultValues: PlaylistForm = {
  name: "",
  visibility: "public",
};

interface Props {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCreated?: (playlistId: number, data: PlaylistForm) => void;
}

function CreatePlaylistDialog({ isOpen, onOpenChange, onCreated }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<PlaylistForm>({
    resolver: zodResolver(playlistSchema),
    defaultValues,
    mode: "onTouched",
  });

  const handleOpenChange = (isOpen: boolean) => {
    form.reset(defaultValues);
    onOpenChange(isOpen);
  };

  const handleSubmit = async (data: PlaylistForm) => {
    setIsLoading(true);
    const response = await userContext.protectedFetch(createPlaylistEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: data.name,
        isVisible: toIsVisible(data.visibility),
      }),
    });
    setIsLoading(false);

    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to create playlist",
        description: "Try again later",
        type: "error",
      });
      return;
    }

    const playlistId: number = await response.json();
    toastContext.show({
      title: "Playlist created",
      type: "success",
    });
    onCreated?.(playlistId, data);
    handleOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <DialogHeader>
            <DialogTitle>Create playlist</DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="name">
                    Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Playlist name"
                    autoComplete="off"
                    className="placeholder:text-foreground/50"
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
                  <FieldLabel htmlFor="visibility">
                    Visibility
                  </FieldLabel>
                  <VisibilitySelect {...field} id="visibility" disabled={isLoading} />
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <Button
              type="submit"
              className="cursor-pointer relative"
              disabled={!form.formState.isValid || isLoading}
            >
              {isLoading && (
                <div className="absolute w-full h-full flex items-center justify-center">
                  <Spinner />
                </div>
              )}
              <span className={isLoading ? "opacity-0" : ""}>Create</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CreatePlaylistDialog;
