"use client";

import { UserContext } from "@/context/userContext";
import type { BasicUserData } from "@/types/user/profile";
import { Plus } from "phosphor-react";
import { useContext, useState } from "react";
import CreatePlaylistDialog from "../playlist/createPlaylistDialog";
import ProfileSection, { ProfileSectionButton } from "./profileSection";
import UserPlaylists from "./userPlaylists";

function UserPlaylistsSection({ profile }: { profile: BasicUserData }) {
  const userContext = useContext(UserContext);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [listVersion, setListVersion] = useState(0);
  const isOwner = userContext.user?.userId === profile.userId;

  return (
    <>
      <ProfileSection
        title="Playlists"
        actions={isOwner && (
          <ProfileSectionButton
            icon={<Plus />}
            label="Create playlist"
            onClick={() => setIsCreateDialogOpen(true)}
          />
        )}
      >
        <UserPlaylists key={listVersion} profile={profile} />
      </ProfileSection>
      <CreatePlaylistDialog
        isOpen={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onCreated={() => setListVersion(version => version + 1)}
      />
    </>
  );
}

export default UserPlaylistsSection;
