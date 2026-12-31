"use client";

import { myReportsEndpoint, reportsEndpoint } from "@/constants/api";
import { UserContext } from "@/context/userContext";
import { fetchPage } from "@/lib/pagination";
import { reportsHref } from "@/lib/report";
import type { ReportsPage } from "@/types/report/report";
import { useRouter } from "next/navigation";
import { useCallback, useContext, useEffect, useState } from "react";
import EmptyState from "../emptyState";
import { Card } from "../ui/card";
import { Spinner } from "../ui/spinner";
import ReportsFilters from "./reportsFilters";
import ReportsPagination from "./reportsPagination";
import ReportsTable from "./reportsTable";

const reportsPageSize = 20;

const reportsTexts = {
  loadError: "Unable to load reports.",
  notFound: "No reports found",
  adminEmpty: "There are no reports yet",
  userEmpty: "You haven't reported any tracks yet",
};

interface Props {
  status: string;
  searchToken: string;
  page: number;
}

function Reports({ status, searchToken, page }: Props) {
  const userContext = useContext(UserContext);
  const router = useRouter();
  const isAdmin = userContext.admin !== null;
  const [reportsPage, setReportsPage] = useState<ReportsPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pagesCount = Math.ceil((reportsPage?.totalCount ?? 0) / reportsPageSize);
  const isFiltered = status !== "" || (isAdmin && searchToken !== "");
  const emptyLabel = isAdmin ? reportsTexts.adminEmpty : reportsTexts.userEmpty;

  const fetchReports = useCallback(() => fetchPage<ReportsPage>(
    isAdmin ? reportsEndpoint : myReportsEndpoint,
    {
      status: status || undefined,
      searchToken: isAdmin && searchToken ? searchToken : undefined,
      page,
      limit: reportsPageSize,
    },
    userContext.protectedFetch,
  ), [userContext, isAdmin, status, searchToken, page]);

  useEffect(() => {
    let isCancelled = false;

    (async () => {
      const nextReportsPage = await fetchReports();
      if (isCancelled) {
        return;
      }
      setReportsPage(nextReportsPage);
      setIsLoading(false);
    })();

    return () => {
      isCancelled = true;
    };
  }, [fetchReports]);

  useEffect(() => {
    if (reportsPage !== null && reportsPage.reports.length === 0 && pagesCount > 0 && page > pagesCount) {
      router.replace(reportsHref({ status, searchToken, page: pagesCount }));
    }
  }, [router, reportsPage, pagesCount, status, searchToken, page]);

  const handleReportClosed = async () => {
    setReportsPage(await fetchReports());
  };

  return (
    <Card className="flex w-full flex-col gap-4.5 px-2 md:px-16">
      <h1 className="text-lg md:text-xl">{isAdmin ? "Reports" : "My reports"}</h1>
      <ReportsFilters status={status} searchToken={searchToken} isAdmin={isAdmin} />

      {isLoading ?
        <div className="flex w-full justify-center"><Spinner className="size-16" /></div> :
        <>
          {reportsPage === null && (
            <p className="text-sm text-destructive">{reportsTexts.loadError}</p>
          )}
          {reportsPage !== null && reportsPage.reports.length === 0 && (
            <EmptyState label={isFiltered ? reportsTexts.notFound : emptyLabel} />
          )}
          {reportsPage !== null && reportsPage.reports.length > 0 && (
            <ReportsTable
              reports={reportsPage.reports}
              isAdmin={isAdmin}
              onReportClosed={handleReportClosed}
            />
          )}
          {pagesCount > 1 && (
            <ReportsPagination
              page={page}
              pagesCount={pagesCount}
              getHref={nextPage => reportsHref({ status, searchToken, page: nextPage })}
            />
          )}
        </>
      }
    </Card>
  );
}

export default Reports;
