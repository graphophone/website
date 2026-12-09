"use client";

import { clearListeningHistoryEndpoint, userListeningHistoryEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { BasicUserData } from "@/types/user/profile";
import { Trash } from "phosphor-react";
import { useContext, useState } from "react";
import ConfirmDialog from "../confirmDialog";
import { Button } from "../ui/button";
import ProfileSection from "./profileSection";
import UserTracks from "./userTracks";

function UserListeningHistory({ profile }: { profile: BasicUserData }) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [listVersion, setListVersion] = useState(0);
  const isOwner = userContext.user?.userId === profile.userId;

  const handleClear = async () => {
    const response = await userContext.protectedFetch(clearListeningHistoryEndpoint, {
      method: "DELETE",
    });
    toastContext.show({
      title: isRequestError(response) ? "Failed to clear listening history" : "Listening history cleared",
      type: isRequestError(response) ? "error" : "success",
    });
    if (!isRequestError(response)) {
      setListVersion(version => version + 1);
    }
  };

  return (
    <>
      <ProfileSection
        title="Listening history"
        actions={isOwner && (
          <Button
            variant="outline"
            size="icon-lg"
            className="cursor-pointer text-foreground"
            aria-label="Clear listening history"
            title="Clear listening history"
            onClick={() => setIsClearDialogOpen(true)}
          >
            <Trash />
          </Button>
        )}
      >
        <UserTracks
          key={listVersion}
          endpoint={userListeningHistoryEndpoint(profile.userId)}
          emptyText={`${profile.username} hasn't listened to any tracks yet`}
        />
      </ProfileSection>
      <ConfirmDialog
        isOpen={isClearDialogOpen}
        onOpenChange={setIsClearDialogOpen}
        title="Clear listening history?"
        description="All tracks will be removed from your listening history."
        confirmLabel="Clear"
        onConfirm={handleClear}
      />
    </>
  );
}

export default UserListeningHistory;
