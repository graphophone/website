"use client";

import { deleteTrackEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { useRequireLogin } from "@/hooks/use-require-login";
import { isRequestError } from "@/lib/error";
import { useRouter } from "next/navigation";
import React, { useContext, useState } from "react";
import { DotsThree, Flag, Pencil, Trash, UploadSimple } from "phosphor-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import ConfirmDialog from "../confirmDialog";
import ReportTrackDialog from "./reportTrackDialog";
import ReuploadAudioDialog from "./reuploadAudioDialog";

interface Props {
  trackId: number;
  isOwner: boolean;
  canDelete: boolean;
  canReuploadAudio: boolean;
  onAudioReuploaded: () => void;
  onDeleted: () => void;
  children?: React.ReactNode;
}

function TrackMenu({
  trackId,
  isOwner,
  canDelete,
  canReuploadAudio,
  onAudioReuploaded,
  onDeleted,
  children,
}: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const router = useRouter();
  const requireLogin = useRequireLogin();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isReuploadDialogOpen, setIsReuploadDialogOpen] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);

  const handleDelete = async () => {
    const response = await userContext.protectedFetch(deleteTrackEndpoint(trackId), {
      method: "DELETE",
    });
    toastContext.show({
      title: isRequestError(response) ? "Failed to delete track" : "Track deleted",
      type: isRequestError(response) ? "error" : "success",
    });
    if (!isRequestError(response)) {
      onDeleted();
    }
  };

  if (userContext.admin !== null) {
    return null;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              className="shrink-0 cursor-pointer text-foreground"
              variant="outline"
              size="icon"
              aria-label="More options"
            />
          }
        >
          <DotsThree />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {isOwner && (
            <DropdownMenuItem onClick={() => router.push(`/tracks/${trackId}/edit`)}>
              <Pencil />
              Edit
            </DropdownMenuItem>
          )}
          {isOwner && canReuploadAudio && (
            <DropdownMenuItem onClick={() => setIsReuploadDialogOpen(true)}>
              <UploadSimple />
              Reupload audio
            </DropdownMenuItem>
          )}
          {isOwner && canDelete && (
            <DropdownMenuItem variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}>
              <Trash />
              Delete
            </DropdownMenuItem>
          )}
          {!isOwner && (
            <DropdownMenuItem onClick={() => requireLogin() && setIsReportDialogOpen(true)}>
              <Flag />
              Report
            </DropdownMenuItem>
          )}
          {children}
        </DropdownMenuContent>
      </DropdownMenu>
      <ReuploadAudioDialog
        trackId={trackId}
        isOpen={isReuploadDialogOpen}
        onOpenChange={setIsReuploadDialogOpen}
        onReuploaded={onAudioReuploaded}
      />
      <ReportTrackDialog
        trackId={trackId}
        isOpen={isReportDialogOpen}
        onOpenChange={setIsReportDialogOpen}
      />
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Delete this track?"
        description="The track will be removed permanently."
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </>
  );
}

export default TrackMenu;
