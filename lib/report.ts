import type { ReportStatus } from "@/types/report/report";

export const reportCategoryLabels: Record<string, string> = {
  inappropriate_content: "Inappropriate content",
  ip_theft: "IP theft",
};

export const reportStatusLabels: Record<ReportStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  dismissed: "Dismissed",
  cancelled: "Cancelled",
};

export function getReportCategoryLabel(category: string) {
  return Object.hasOwn(reportCategoryLabels, category) ? reportCategoryLabels[category] : category;
}

interface ReportsQuery {
  status: string;
  searchToken: string;
  page: number;
}

export function reportsHref({ status, searchToken, page }: ReportsQuery) {
  const params = new URLSearchParams();
  if (status) {
    params.set("status", status);
  }
  if (searchToken) {
    params.set("q", searchToken);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  return params.size > 0 ? `/reports?${params}` : "/reports";
}
