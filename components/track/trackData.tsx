"use client";

import {
  toggleTrackLikeEndpoint,
  trackEndpoint,
} from "@/constants/api";
import { PlayerContext } from "@/context/playerContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { formatCreatedAt } from "@/lib/utils";
import { canDeleteTrack, canReuploadAudio, uploadStatusLabels } from "@/lib/track";
import { FullTrackData, TrackLikeData } from "@/types/track/track";
import { useContext, useEffect, useState } from "react";
import { Card, CardContent } from "../ui/card";
import { ToastContext } from "@/context/toastContext";
import { useRequireLogin } from "@/hooks/use-require-login";
import { useRouter } from "next/navigation";
import { Spinner } from "../ui/spinner";
import UserChip from "../user/userChip";
import PlayableThumbnail from "../playableThumbnail";
import PrivateBadge from "../privateBadge";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { ChatCircle } from "phosphor-react";
import BannedBadge from "./bannedBadge";
import TrackMenu from "./trackMenu";
import TrackActionsRow from "./trackActionsRow";
import TrackComments from "./trackComments";
import AddToPlaylistDialog from "../playlist/addToPlaylistDialog";

interface Props {
  trackId: number;
  commentId?: number;
}

function TrackData({ trackId, commentId }: Props) {
  const userContext = useContext(UserContext);
  const { currentTrack, isPlaying, playTrack, togglePlay } = useContext(PlayerContext);
  const router = useRouter();
  const [trackData, setTrackData] = useState<FullTrackData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isAddToPlaylistOpen, setIsAddToPlaylistOpen] = useState(false);
  const toastContext = useContext(ToastContext);
  const requireLogin = useRequireLogin();
  const isUploaded = trackData?.uploadStatus === "uploaded";
  const isOwner = !!trackData?.uploader && userContext.user?.userId === trackData.uploader.userId;
  const isCurrent = trackData !== null && currentTrack?.id === trackData.id;
  const description = trackData?.description ?? "";
  const hasLongDescription = description.length > 64;
  const visibleDescription = isDescriptionExpanded || !hasLongDescription
    ? description
    : `${description.slice(0, 64).trimEnd()}...`;

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const res = await userContext.protectedFetch(trackEndpoint(trackId), {
        method: "GET",
      });

      if (isRequestError(res)) {
        toastContext.show({
          title: "Track not found",
          description: "Try again later",
          type: "error",
        });
        setIsLoading(false);
        router.push("/");
        return;
      }

      const data: FullTrackData = await res.json();
      setTrackData(data);
      setIsLoading(false);
    })();
  }, [trackId, router, toastContext, userContext]);

  const handleLike = async () => {
    if (!requireLogin()) {
      return;
    }
    const response = await userContext.protectedFetch(toggleTrackLikeEndpoint(trackId), {
      method: "PATCH",
    });
    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to like track",
        type: "error",
      });
      return;
    }

    const { isLiked }: TrackLikeData = await response.json();
    setTrackData(currentTrackData => {
      if (!currentTrackData) {
        return currentTrackData;
      }

      return {
        ...currentTrackData,
        isLiked,
        likeCount: currentTrackData.likeCount + Number(isLiked) - Number(currentTrackData.isLiked),
      };
    });
  };

  const handleAudioReuploaded = () => {
    setTrackData(currentTrackData => {
      if (!currentTrackData) {
        return currentTrackData;
      }

      return {
        ...currentTrackData,
        uploadStatus: "waiting_for_processing",
      };
    });
  };

  if (isLoading || trackData === null) {
    return (
      <div className="w-full h-full flex justify-center items-center">
        <Spinner className="size-32" />
      </div>
    );
  }

  return (
    <Card className="w-full grow">
      <CardContent className="w-full h-full flex flex-col gap-4.5">
        <div className="grid w-full grid-cols-[auto_minmax(0,1fr)] gap-3 md:grid-rows-[auto_1fr] md:gap-x-4.5 md:gap-y-2">
          <PlayableThumbnail
            className="size-24 md:row-span-2 md:size-41"
            thumbnailUrl={trackData.thumbnailUrl}
            alt="track thumbnail"
            emptyAlt="empty track thumbnail"
            canPlay={isUploaded}
            isPlaying={isCurrent && isPlaying}
            onPlay={() => (isCurrent ? togglePlay() : void playTrack(trackData))}
            isCurrent={isCurrent}
          />

          <div className="min-w-0 flex flex-col gap-2">
            <div className="flex items-start gap-2">
              <h1 className="min-w-0 flex-1 line-clamp-2 break-words text-xl font-bold md:text-3xl" title={trackData.title}>
                {trackData.title}
              </h1>
              <div className="flex shrink-0 items-center gap-2">
                {trackData.isBanned && <BannedBadge trackId={trackId} />}
                {!trackData.isVisible && <PrivateBadge />}
                {trackData.uploadStatus !== "uploaded" && (
                  <Badge>{uploadStatusLabels[trackData.uploadStatus]}</Badge>
                )}
                <TrackMenu
                  trackId={trackId}
                  isOwner={isOwner}
                  canDelete={canDeleteTrack(trackData.uploadStatus)}
                  canReuploadAudio={canReuploadAudio(trackData.uploadStatus)}
                  onAudioReuploaded={handleAudioReuploaded}
                  onDeleted={() => router.push("/")}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-foreground">
              <span className="font-semibold">Categories:</span>
              {trackData.categories.length > 0 ? trackData.categories.map(category => (
                <Badge key={category.id} variant="outline" className="text-foreground">
                  {category.name}
                </Badge>
              )) : (
                <span>No categories</span>
              )}
            </div>
            {trackData.uploader ?
              <UserChip profile={trackData.uploader} /> :
              <span className="text-sm text-foreground/50">Failed to get user</span>
            }
          </div>

          {isUploaded && (
            <TrackActionsRow
              className="col-span-2 md:col-span-1 md:self-end"
              durationSeconds={trackData.durationSeconds}
              isLiked={trackData.isLiked}
              playCount={trackData.playCount}
              likeCount={trackData.likeCount}
              onLike={handleLike}
              onAddToPlaylist={() => requireLogin() && setIsAddToPlaylistOpen(true)}
            />
          )}
        </div>
        <AddToPlaylistDialog
          trackId={trackId}
          isOpen={isAddToPlaylistOpen}
          onOpenChange={setIsAddToPlaylistOpen}
        />
        {description && (
          <div className="min-w-0 text-sm text-foreground [overflow-wrap:anywhere] whitespace-pre-wrap">
            <span className="font-semibold">Description: </span>
            <span className="break-words">{visibleDescription}</span>
            {hasLongDescription && (
              <Button
                className="ml-1 h-auto p-0 text-foreground"
                variant="link"
                onClick={() => setIsDescriptionExpanded(expanded => !expanded)}
              >
                {isDescriptionExpanded ? "Show less" : "Show more"}
              </Button>
            )}
          </div>
        )}
        <span className="text-sm text-foreground">
          <span className="font-semibold">Created: </span>
          {formatCreatedAt(trackData.createdAt)}
        </span>
        <section className="flex flex-col gap-3 border-t pt-4">
          <div className="flex items-center gap-2">
            <ChatCircle />
            <h2 className="text-xl font-semibold">Comments</h2>
          </div>
          {isUploaded ?
            <TrackComments trackId={trackId} commentId={commentId} /> :
            <p className="text-sm text-foreground">
              No actions can be performed until this track is uploaded.
            </p>
          }
        </section>
      </CardContent>
    </Card>
  )
}

export default TrackData