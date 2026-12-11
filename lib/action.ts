import type { ActionsEntry, ActionsSection, RecentAction } from "@/types/action/action";

export const actionDescriptions: Record<RecentAction["type"], string> = {
  track_upload: "Uploaded track",
  playlist_creation: "Created playlist",
  comment_creation: "Commented on track",
  track_like: "Liked track",
  playlist_like: "Liked playlist",
  follow: "Followed user",
};

function getTrackId(action: RecentAction) {
  switch (action.type) {
    case "track_upload":
    case "track_like":
      return action.data.id;
    case "comment_creation":
      return action.data.track?.id;
    default:
      return undefined;
  }
}

function getPlaylistId(action: RecentAction) {
  switch (action.type) {
    case "playlist_creation":
    case "playlist_like":
      return action.data.id;
    default:
      return undefined;
  }
}

export function removeDeletedActions(actions: RecentAction[], deleted: RecentAction) {
  switch (deleted.type) {
    case "track_upload":
    case "track_like":
      return actions.filter(item => getTrackId(item) !== deleted.data.id);
    case "playlist_creation":
    case "playlist_like":
      return actions.filter(item => getPlaylistId(item) !== deleted.data.id);
    default:
      return actions.filter(item => item !== deleted);
  }
}

export function toActionsEntries(
  actions: RecentAction[],
  sections: ActionsSection[],
  isEnded: boolean,
): ActionsEntry[] {
  const toEntry = (action: RecentAction) => ({ type: "action" as const, action });
  const entries: ActionsEntry[] = [];
  let addedCount = 0;

  for (const section of sections) {
    const nextCount = addedCount + section.actionsBefore;
    if (nextCount > actions.length && !isEnded) {
      break;
    }
    entries.push(...actions.slice(addedCount, nextCount).map(toEntry));
    entries.push({ type: "section", section });
    addedCount = nextCount;
  }

  return [...entries, ...actions.slice(addedCount).map(toEntry)];
}
