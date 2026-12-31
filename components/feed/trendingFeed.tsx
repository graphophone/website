"use client";

import {
  trendingPlaylistsEndpoint,
  trendingTracksEndpoint,
  trendingUsersEndpoint,
} from "@/constants/api";
import { useCarouselItems } from "@/hooks/use-carousel-items";
import type { BasicPlaylistData } from "@/types/playlist/playlist";
import type { BasicTrackData } from "@/types/track/track";
import type { FollowData } from "@/types/user/profile";
import Carousel from "../carousel/carousel";
import PlaylistCarouselCard from "../carousel/playlistCarouselCard";
import TrackCarouselCard from "../carousel/trackCarouselCard";
import UserCarouselCard from "../carousel/userCarouselCard";
import EmptyState from "../emptyState";
import { Spinner } from "../ui/spinner";

function TrendingFeed() {
  const tracks = useCarouselItems<BasicTrackData>(trendingTracksEndpoint);
  const playlists = useCarouselItems<BasicPlaylistData>(trendingPlaylistsEndpoint);
  const users = useCarouselItems<FollowData>(trendingUsersEndpoint);
  const lists = [tracks, playlists, users];
  const isEmpty = lists.every(list => list.items.length === 0);
  const isLoading = isEmpty && lists.some(list => list.isLoading);

  if (isLoading) {
    return <div
      className="flex w-full grow items-center
      justify-center"
      >
        <Spinner className="size-16" />
      </div>;
  }

  if (isEmpty) {
    return <EmptyState label="Nothing is trending right now" />;
  }

  return (
    <div className="flex flex-col divide-y">
      {tracks.items.length > 0 && (
        <Carousel title="Trending tracks">
          {tracks.items.map(track => <TrackCarouselCard key={track.id} track={track} />)}
        </Carousel>
      )}
      {playlists.items.length > 0 && (
        <Carousel title="Trending playlists">
          {playlists.items.map(playlist => <PlaylistCarouselCard key={playlist.id} playlist={playlist} />)}
        </Carousel>
      )}
      {users.items.length > 0 && (
        <Carousel title="Trending users">
          {users.items.map(follow => <UserCarouselCard key={follow.user.userId} follow={follow} />)}
        </Carousel>
      )}
    </div>
  );
}

export default TrendingFeed;
