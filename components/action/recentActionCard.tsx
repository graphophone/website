"use client";

import { actionDescriptions } from "@/lib/action";
import { formatCreatedAt } from "@/lib/utils";
import type { RecentAction } from "@/types/action/action";
import TrackCard from "../track/trackCard";
import TrackChip from "../track/trackChip";
import UserCard from "../user/userCard";
import UserChip from "../user/userChip";
import UserPlaylistCard from "../user/userPlaylistCard";
import CommentActionCard from "./commentActionCard";

interface Props {
  action: RecentAction;
  onDeleted: () => void;
}

function ActionDataCard({ action, onDeleted }: Props) {
  switch (action.type) {
    case "track_upload":
    case "track_like":
      return <TrackCard track={action.data} onDeleted={onDeleted} />;
    case "playlist_creation":
    case "playlist_like":
      return <UserPlaylistCard playlist={action.data} onDeleted={onDeleted} />;
    case "comment_creation":
      return <CommentActionCard comment={action.data} onDeleted={onDeleted} />;
    case "follow":
      return <UserCard follow={action.data} />;
  }
}

function RecentActionCard({ action, onDeleted }: Props) {
  return (
    <div className="flex w-full min-w-0 flex-col pt-3 md:pt-4">
      <div className="flex items-center gap-2 text-sm">
        <span className="shrink-0 text-foreground/50">{formatCreatedAt(action.createdAt)}</span>
        {action.user && <UserChip profile={action.user} />}
        <span className="truncate">{actionDescriptions[action.type]}</span>
        {action.type === "comment_creation" && action.data.track && (
          <TrackChip track={action.data.track} className="min-w-8 flex-1" />
        )}
      </div>
      <ActionDataCard action={action} onDeleted={onDeleted} />
    </div>
  );
}

export default RecentActionCard;
