"use client";

import { followsCountEndpoint, playlistEndpoint, trackEndpoint, userEndpoint } from "@/constants/api";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import type { NotificationData } from "@/types/notification/notification";
import type { BasicPlaylistData } from "@/types/playlist/playlist";
import type { FullTrackData } from "@/types/track/track";
import type { FollowData, FollowsCountData, FullUserData } from "@/types/user/profile";
import { useContext, useEffect, useState } from "react";
import TrackCard from "../track/trackCard";
import { Spinner } from "../ui/spinner";
import UserCard from "../user/userCard";
import UserPlaylistCard from "../user/userPlaylistCard";

const entityTexts = {
  trackError: "Unable to load the track.",
  playlistError: "Unable to load the playlist.",
  userError: "Unable to load the user.",
};

function EntityLoading() {
  return <div className="flex w-full justify-center"><Spinner className="size-8" /></div>;
}

function EntityError({ text }: { text: string }) {
  return <p className="text-sm text-destructive">{text}</p>;
}

function NotificationTrack({ trackId, onDeleted }: { trackId: number; onDeleted: () => void }) {
  const userContext = useContext(UserContext);
  const [track, setTrack] = useState<FullTrackData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await userContext.protectedFetch(trackEndpoint(trackId), {
        method: "GET",
      });
      if (!isRequestError(res)) {
        const data: FullTrackData = await res.json();
        setTrack(data);
      }
      setIsLoading(false);
    })();
  }, [trackId, userContext]);

  if (isLoading) {
    return <EntityLoading />;
  }
  if (track === null) {
    return <EntityError text={entityTexts.trackError} />;
  }
  return <TrackCard track={track} onDeleted={onDeleted} />;
}

function NotificationPlaylist({ playlistId, onDeleted }: { playlistId: number; onDeleted: () => void }) {
  const userContext = useContext(UserContext);
  const [playlist, setPlaylist] = useState<BasicPlaylistData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await userContext.protectedFetch(playlistEndpoint(playlistId), {
        method: "GET",
      });
      if (!isRequestError(res)) {
        const data: BasicPlaylistData = await res.json();
        setPlaylist(data);
      }
      setIsLoading(false);
    })();
  }, [playlistId, userContext]);

  if (isLoading) {
    return <EntityLoading />;
  }
  if (playlist === null) {
    return <EntityError text={entityTexts.playlistError} />;
  }
  return <UserPlaylistCard playlist={playlist} onDeleted={onDeleted} />;
}

function NotificationUser({ userId }: { userId: number }) {
  const userContext = useContext(UserContext);
  const [follow, setFollow] = useState<FollowData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [userRes, followsCountRes] = await Promise.all([
        userContext.protectedFetch(userEndpoint(userId), { method: "GET" }),
        userContext.protectedFetch(followsCountEndpoint(userId), { method: "GET" }),
      ]);
      if (!isRequestError(userRes)) {
        const user: FullUserData = await userRes.json();
        const followsCount: FollowsCountData | null = isRequestError(followsCountRes) ?
          null :
          await followsCountRes.json();
        setFollow({ user, followsCount });
      }
      setIsLoading(false);
    })();
  }, [userId, userContext]);

  if (isLoading) {
    return <EntityLoading />;
  }
  if (follow === null) {
    return <EntityError text={entityTexts.userError} />;
  }
  return <UserCard follow={follow} />;
}

interface Props {
  notification: NotificationData;
  onEntityDeleted: () => void;
}

function NotificationEntity({ notification, onEntityDeleted }: Props) {
  switch (notification.notificationType) {
    case "track_like":
    case "comment":
      return <NotificationTrack trackId={notification.track.id} onDeleted={onEntityDeleted} />;
    case "playlist_like":
      return <NotificationPlaylist playlistId={notification.playlist.id} onDeleted={onEntityDeleted} />;
    case "follow":
      return notification.actor && <NotificationUser userId={notification.actor.userId} />;
  }
}

export default NotificationEntity;
