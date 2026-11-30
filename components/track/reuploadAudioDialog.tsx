"use client";

import { ToastContext } from "@/context/toastContext";
import { useTrackAudioUpload } from "@/hooks/use-track-audio-upload";
import { ReuploadAudioForm, reuploadAudioSchema } from "@/types/track/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Field, FieldError } from "../ui/field";
import { Spinner } from "../ui/spinner";
import AudioUpload from "../upload-track/audioUpload";

interface Props {
  trackId: number;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onReuploaded: () => void;
}

function ReuploadAudioDialog({ trackId, isOpen, onOpenChange, onReuploaded }: Props) {
  const toastContext = useContext(ToastContext);
  const { uploadTrackAudio } = useTrackAudioUpload();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ReuploadAudioForm>({
    resolver: zodResolver(reuploadAudioSchema),
    defaultValues: {
      audio: undefined,
    },
    mode: "onTouched",
  });

  const handleOpenChange = (isOpen: boolean) => {
    form.reset({ audio: undefined });
    onOpenChange(isOpen);
  };

  const handleSubmit = async (data: ReuploadAudioForm) => {
    setIsLoading(true);
    const uploadError = await uploadTrackAudio(trackId, data.audio);
    setIsLoading(false);

    if (uploadError) {
      return;
    }

    toastContext.show({
      title: "Audio uploaded",
      type: "success",
    });
    onReuploaded();
    handleOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <DialogHeader>
            <DialogTitle>Reupload audio</DialogTitle>
          </DialogHeader>
          <Controller
            name="audio"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field className="w-fit h-fit self-center">
                <AudioUpload
                  selectedAudio={field.value}
                  onSelect={selectedAudio => {
                    field.onChange(selectedAudio ?? undefined);
                  }}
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
              disabled={!form.formState.isValid || isLoading}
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

export default ReuploadAudioDialog;
