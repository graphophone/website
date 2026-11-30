"use client";

import { playlistEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { useContext, useState } from "react";
import { DotsThree, Pencil, Trash } from "phosphor-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import ConfirmDialog from "../confirmDialog";
import EditPlaylistDialog, { type PlaylistUpdate } from "./editPlaylistDialog";

interface Props {
  playlistId: number;
  name: string;
  isVisible: boolean;
  onUpdated: (update: PlaylistUpdate) => void;
  onDeleted: () => void;
}

function PlaylistMenu({ playlistId, name, isVisible, onUpdated, onDeleted }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleDelete = async () => {
    const response = await userContext.protectedFetch(playlistEndpoint(playlistId), {
      method: "DELETE",
    });
    toastContext.show({
      title: isRequestError(response) ? "Failed to delete playlist" : "Playlist deleted",
      type: isRequestError(response) ? "error" : "success",
    });
    if (!isRequestError(response)) {
      onDeleted();
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              className="shrink-0 cursor-pointer text-foreground"
              variant="outline"
              size="icon"
              aria-label="Playlist options"
            />
          }
        >
          <DotsThree />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
            <Pencil />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}>
            <Trash />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <EditPlaylistDialog
        key={`${name}-${isVisible}`}
        playlistId={playlistId}
        name={name}
        isVisible={isVisible}
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onUpdated={onUpdated}
      />
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Delete this playlist?"
        description="The playlist will be removed permanently."
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </>
  );
}

export default PlaylistMenu;
