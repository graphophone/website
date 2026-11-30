"use client";

import type { BasicUserData } from "@/types/user/profile";
import { useState } from "react";
import { userLikedTracksEndpoint } from "@/constants/api";
import { Button } from "../ui/button";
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
    <div className="flex w-full flex-col gap-2">
      <div className="flex gap-2">
        {likesTabs.map(tab => (
          <Button
            key={tab.value}
            className="cursor-pointer"
            variant={currentTab === tab.value ? "default" : "outline"}
            onClick={() => setCurrentTab(tab.value)}
          >
            {tab.label}
          </Button>
        ))}
      </div>
      {currentTab === "tracks" ?
        (
          <UserTracks
            endpoint={userLikedTracksEndpoint(profile.userId)}
            emptyText={`${profile.username} hasn't liked any tracks yet`}
          />
        ) :
        <UserPlaylists profile={profile} liked={true} />
      }
    </div>
  );
}

export default UserLikes;
