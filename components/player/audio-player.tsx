"use client";

import { toggleTrackLikeEndpoint } from "@/constants/api";
import { UserContext } from "@/context/userContext";
import { PlayerContext } from "@/context/playerContext";
import { ToastContext } from "@/context/toastContext";
import { isRequestError } from "@/lib/error";
import { cn } from "@/lib/utils";
import type { BasicTrackData, TrackLikeData } from "@/types/track/track";
import Link from "next/link";
import { useContext, useState } from "react";
import { Heart, ListPlus, Pause, Play, SkipBack, SkipForward } from "phosphor-react";
import { Button } from "../ui/button";
import PlayableThumbnail from "../playableThumbnail";
import UserChip from "../user/userChip";
import UsernameLink from "../user/usernameLink";
import { useHorizontalSwipe } from "@/hooks/use-horizontal-swipe";
import { useRequireLogin } from "@/hooks/use-require-login";
import AddToPlaylistDialog from "../playlist/addToPlaylistDialog";
import PlayerTrackPreview from "./player-track-preview";

const formatTime = (seconds: number) => {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

function AudioPlayer() {
  const userContext = useContext(UserContext);
  const requireLogin = useRequireLogin();
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    hasNextTrack,
    hasPreviousTrack,
    nextTrack,
    previousTrack,
    togglePlay,
    seek,
    playNextTrack,
    playPreviousTrack,
  } = useContext(PlayerContext);
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const toastContext = useContext(ToastContext);
  const [likedTrack, setLikedTrack] = useState<{ id: number; isLiked: boolean } | null>(null);
  const [isAddToPlaylistOpen, setIsAddToPlaylistOpen] = useState(false);
  const [swipeTarget, setSwipeTarget] = useState<BasicTrackData | null>(null);
  const swipe = useHorizontalSwipe({
    canSwipeLeft: hasNextTrack,
    canSwipeRight: hasPreviousTrack,
    onSwipeLeft: async () => {
      setSwipeTarget(nextTrack);
      await playNextTrack();
    },
    onSwipeRight: async () => {
      setSwipeTarget(previousTrack);
      await playPreviousTrack();
    },
  });
  const isWaitingForSwipe = swipe.phase === "waiting";

  if (!currentTrack) {
    return null;
  }

  const totalSeconds = duration || currentTrack.durationSeconds || 0;
  const sliderValue = Math.min(scrubTime ?? currentTime, totalSeconds);

  const commitScrub = () => {
    if (scrubTime !== null) {
      seek(scrubTime);
      setScrubTime(null);
    }
  };

  const isLiked = likedTrack?.id === currentTrack.id ? likedTrack.isLiked : currentTrack.isLiked;

  const handleLike = async () => {
    if (!requireLogin()) {
      return;
    }
    const response = await userContext.protectedFetch(toggleTrackLikeEndpoint(currentTrack.id), {
      method: "PATCH",
    });
    if (isRequestError(response)) {
      toastContext.show({ title: "Failed to like track", type: "error" });
      return;
    }
    const { isLiked: newIsLiked }: TrackLikeData = await response.json();
    setLikedTrack({ id: currentTrack.id, isLiked: newIsLiked });
  };

  return (
    <div className="md:px-[9vw]">
      <div className="touch-pan-y overflow-hidden border-t bg-card shadow-sm" {...swipe.handlers}>
        <div
          className={cn("relative", swipe.isAnimating && "transition-transform duration-200 ease-out")}
          style={{ transform: `translateX(${swipe.offset}px)` }}
        >
          <PlayerTrackPreview
            className="absolute inset-y-0 right-full w-full border-r"
            track={isWaitingForSwipe ? swipeTarget : previousTrack}
          />
          <div className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 p-2 md:grid-cols-[auto_auto_auto_auto_minmax(0,1fr)_auto] md:gap-y-2 md:p-3">
            <PlayableThumbnail
              className="col-start-1 row-span-2 row-start-1 size-14 md:hidden"
              thumbnailUrl={currentTrack.thumbnailUrl}
              alt="track thumbnail"
              emptyAlt="empty track thumbnail"
              canPlay={true}
              isPlaying={isPlaying}
              onPlay={togglePlay}
              isCurrent={true}
            />
            <PlayableThumbnail
              className="hidden size-20 md:col-start-1 md:row-span-2 md:row-start-1 md:block"
              thumbnailUrl={currentTrack.thumbnailUrl}
              alt="track thumbnail"
              emptyAlt="empty track thumbnail"
              canPlay={false}
              isPlaying={isPlaying}
              onPlay={togglePlay}
              isCurrent={true}
            />

            <div className="col-span-2 col-start-2 row-start-1 flex min-w-0 items-center justify-between gap-3 md:col-span-5">
              <Link
                href={`/tracks/${currentTrack.id}`}
                className="truncate text-sm font-bold md:text-lg"
                title={currentTrack.title}
              >
                {currentTrack.title}
              </Link>
              {currentTrack.uploader && (
                <UsernameLink className="max-w-[40%] shrink-0 md:hidden" profile={currentTrack.uploader} />
              )}
              <div className="hidden shrink-0 md:block">
                {currentTrack.uploader ?
                  <UserChip profile={currentTrack.uploader} /> :
                  <span className="text-sm text-foreground/50">Failed to get user</span>
                }
              </div>
            </div>

            <Button
              variant="outline"
              size="icon"
              className="hidden cursor-pointer text-foreground md:col-start-2 md:row-start-2 md:inline-flex"
              aria-label="Previous track"
              disabled={!hasPreviousTrack}
              onClick={playPreviousTrack}
            >
              <SkipBack />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="hidden size-8 cursor-pointer text-foreground md:col-start-3 md:row-start-2 md:inline-flex"
              aria-label={isPlaying ? "Pause" : "Play"}
              onClick={togglePlay}
            >
              {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="hidden cursor-pointer text-foreground md:col-start-4 md:row-start-2 md:inline-flex"
              aria-label="Next track"
              disabled={!hasNextTrack}
              onClick={playNextTrack}
            >
              <SkipForward />
            </Button>

            <input
              className="col-start-2 row-start-2 min-w-0 accent-primary md:col-start-5"
              type="range"
              min={0}
              max={totalSeconds}
              step={0.1}
              value={sliderValue}
              onChange={(e) => setScrubTime(Number(e.target.value))}
              onPointerUp={commitScrub}
              onKeyUp={commitScrub}
              onBlur={commitScrub}
              disabled={totalSeconds === 0}
              aria-label="Playback progress"
              aria-valuetext={`${formatTime(sliderValue)} of ${formatTime(totalSeconds)}`}
            />

            <div className="col-start-3 row-start-2 flex items-center gap-2 md:col-start-6">
              <Button
                className="shrink-0 cursor-pointer text-foreground"
                variant="outline"
                size="icon"
                aria-label={isLiked ? "Liked" : "Like"}
                onClick={handleLike}
              >
                <Heart className={isLiked ? "fill-red-500 text-red-500" : undefined} weight={isLiked ? "fill" : "regular"} />
              </Button>
              <Button
                className="shrink-0 cursor-pointer text-foreground"
                variant="outline"
                size="icon"
                aria-label="Add to playlist"
                onClick={() => requireLogin() && setIsAddToPlaylistOpen(true)}
              >
                <ListPlus />
              </Button>
            </div>
          </div>
          <PlayerTrackPreview
            className="absolute inset-y-0 left-full w-full border-l"
            track={isWaitingForSwipe ? swipeTarget : nextTrack}
          />
        </div>
      </div>
      <AddToPlaylistDialog
        trackId={currentTrack.id}
        isOpen={isAddToPlaylistOpen}
        onOpenChange={setIsAddToPlaylistOpen}
      />
    </div>
  );
}

export default AudioPlayer;
