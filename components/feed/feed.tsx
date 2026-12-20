"use client";

import {
  feedEndpoint,
  recommendedTracksEndpoint,
  trendingPlaylistsEndpoint,
  trendingTracksEndpoint,
  trendingUsersEndpoint,
} from "@/constants/api";
import { UserContext } from "@/context/userContext";
import type { ActionsSection } from "@/types/action/action";
import type { BasicPlaylistData } from "@/types/playlist/playlist";
import type { BasicTrackData } from "@/types/track/track";
import type { FollowData } from "@/types/user/profile";
import { Fragment, useContext } from "react";
import RecentActions from "../action/recentActions";
import CarouselSection from "../carousel/carouselSection";
import EmptyState from "../emptyState";
import PlaylistCarouselCard from "../carousel/playlistCarouselCard";
import TrackCarouselCard from "../carousel/trackCarouselCard";
import UserCarouselCard from "../carousel/userCarouselCard";
import { Spinner } from "../ui/spinner";

const trendingSections: ActionsSection[] = [
  {
    id: "trending-tracks",
    actionsBefore: 3,
    content: (
      <CarouselSection
        title="Trending tracks"
        endpoint={trendingTracksEndpoint}
        renderItem={(track: BasicTrackData) => <TrackCarouselCard key={track.id} track={track} />}
      />
    ),
  },
  {
    id: "trending-playlists",
    actionsBefore: 15,
    content: (
      <CarouselSection
        title="Trending playlists"
        endpoint={trendingPlaylistsEndpoint}
        renderItem={(playlist: BasicPlaylistData) => (
          <PlaylistCarouselCard key={playlist.id} playlist={playlist} />
        )}
      />
    ),
  },
  {
    id: "trending-users",
    actionsBefore: 25,
    content: (
      <CarouselSection
        title="Trending users"
        endpoint={trendingUsersEndpoint}
        renderItem={(follow: FollowData) => <UserCarouselCard key={follow.user.userId} follow={follow} />}
      />
    ),
  },
];

const feedSections: ActionsSection[] = [
  ...trendingSections,
  {
    id: "recommended-tracks",
    actionsBefore: 35,
    content: (
      <CarouselSection
        title="You may like"
        endpoint={recommendedTracksEndpoint}
        renderItem={(track: BasicTrackData) => <TrackCarouselCard key={track.id} track={track} />}
      />
    ),
  },
];

function Feed() {
  const userContext = useContext(UserContext);

  if (userContext.user !== null) {
    return (
      <RecentActions
        endpoint={feedEndpoint}
        emptyText="Users you follow don't have any recent activity yet"
        sections={feedSections}
      />
    );
  }

  if (userContext.isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  return (
    <div className="flex w-full grow flex-col">
      <div className="peer flex flex-col divide-y">
        {trendingSections.map(section => (
          <Fragment key={section.id}>{section.content}</Fragment>
        ))}
      </div>
      <EmptyState label="Nothing is trending right now" className="hidden peer-empty:flex" />
    </div>
  );
}

export default Feed;
