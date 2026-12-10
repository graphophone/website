"use client";

import { UserContext } from "@/context/userContext";
import { useCursorList } from "@/hooks/use-cursor-list";
import { removeDeletedActions } from "@/lib/action";
import { fetchPage, getPageSize } from "@/lib/pagination";
import type { RecentActionsCursor, RecentActionsPage } from "@/types/action/action";
import { useCallback, useContext } from "react";
import { Spinner } from "../ui/spinner";
import RecentActionCard from "./recentActionCard";

const actionsTexts = {
  loadError: "Unable to load recent activity.",
  loadMoreError: "Unable to load more activity.",
};

interface Props {
  endpoint: string;
  emptyText: string;
}

function RecentActions({ endpoint, emptyText }: Props) {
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
    endOfListRef,
  } = useCursorList(fetchActions);

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  return (
    <div className="flex w-full flex-col">
      {hasError && (
        <p className="text-sm text-destructive">
          {actions.length === 0 ? actionsTexts.loadError : actionsTexts.loadMoreError}
        </p>
      )}
      {isEmpty ? (
        <p>{emptyText}</p>
      ) : (
        <>
          <div className="flex flex-col divide-y">
            {actions.map(item => (
              <RecentActionCard
                key={`${item.type}-${item.id}`}
                action={item}
                onDeleted={() => setActions(currentActions => removeDeletedActions(currentActions, item))}
              />
            ))}
          </div>
          <div ref={endOfListRef} className="flex min-h-8 w-full justify-center">
            {isLoadingNextPage && <Spinner className="size-8" />}
          </div>
        </>
      )}
    </div>
  );
}

export default RecentActions;
