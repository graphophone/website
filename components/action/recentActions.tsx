"use client";

import { UserContext } from "@/context/userContext";
import { useCursorList } from "@/hooks/use-cursor-list";
import { removeDeletedActions, toActionsEntries } from "@/lib/action";
import { fetchPage, getPageSize } from "@/lib/pagination";
import type { ActionsSection, RecentActionsCursor, RecentActionsPage } from "@/types/action/action";
import { Fragment, useCallback, useContext } from "react";
import EmptyState from "../emptyState";
import { Spinner } from "../ui/spinner";
import RecentActionCard from "./recentActionCard";

const actionsTexts = {
  loadError: "Unable to load recent activity.",
  loadMoreError: "Unable to load more activity.",
};

interface Props {
  endpoint: string;
  emptyText: string;
  sections?: ActionsSection[];
}

function RecentActions({ endpoint, emptyText, sections = [] }: Props) {
  const userContext = useContext(UserContext);
  const fetchActions = useCallback(async (cursor?: RecentActionsCursor) => {
    const page = await fetchPage<RecentActionsPage>(
      endpoint,
      { limit: getPageSize(), ...cursor },
      userContext.protectedFetch,
    );
    return page && { items: page.actions, cursor: page.cursor };
  }, [userContext, endpoint]);
  const {
    items: actions,
    setItems: setActions,
    isLoading,
    isLoadingNextPage,
    hasError,
    isEmpty,
    isEnded,
    endOfListRef,
  } = useCursorList(fetchActions);

  if (isLoading) {
    return <div
      className="flex w-full grow items-center
      justify-center"
    >
      <Spinner className="size-16" />
    </div>;
  }

  return (
    <div className="flex w-full grow flex-col">
      {hasError && (
        <p className="text-sm text-destructive">
          {actions.length === 0 ? actionsTexts.loadError : actionsTexts.loadMoreError}
        </p>
      )}
      {isEmpty && <EmptyState label={emptyText} />}
      <div className="flex flex-col divide-y">
        {toActionsEntries(actions, sections, isEnded).map(entry => {
          if (entry.type === "section") {
            return <Fragment key={entry.section.id}>{entry.section.content}</Fragment>;
          }
          const { action } = entry;
          return (
            <RecentActionCard
              key={`${action.type}-${action.id}`}
              action={action}
              onDeleted={() => setActions(currentActions => removeDeletedActions(currentActions, action))}
            />
          );
        })}
      </div>
      {!isEmpty && (
        <div ref={endOfListRef} className="flex min-h-8 w-full justify-center">
          {isLoadingNextPage && <Spinner className="size-8" />}
        </div>
      )}
    </div>
  );
}

export default RecentActions;
