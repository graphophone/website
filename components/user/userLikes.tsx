"use client";

import type { BasicUserData } from "@/types/user/profile";
import { useState } from "react";
import { userLikedTracksEndpoint } from "@/constants/api";
import { Button } from "../ui/button";
import ProfileSection from "./profileSection";
import UserPlaylists from "./userPlaylists";
import UserTracks from "./userTracks";

const likesTabs = [
  { label: "Tracks", value: "tracks" },
  { label: "Playlists", value: "playlists" },
] as const;

type LikesTab = typeof likesTabs[number]["value"];

function UserLikes({ profile }: { profile: BasicUserData }) {
  const [currentTab, setCurrentTab] = useState<LikesTab>("tracks");

  return (
    <ProfileSection
      title="Likes"
      actions={likesTabs.map(tab => (
        <Button
          key={tab.value}
          size="lg"
          className="cursor-pointer"
          variant={currentTab === tab.value ? "default" : "outline"}
          onClick={() => setCurrentTab(tab.value)}
        >
          {tab.label}
        </Button>
      ))}
    >
      {currentTab === "tracks" ?
        (
          <UserTracks
            endpoint={userLikedTracksEndpoint(profile.userId)}
            emptyText={`${profile.username} hasn't liked any tracks yet`}
          />
        ) :
        <UserPlaylists profile={profile} liked={true} />
      }
    </ProfileSection>
  );
}

export default UserLikes;
