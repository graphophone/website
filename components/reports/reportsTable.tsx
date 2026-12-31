import { getReportCategoryLabel, reportStatusLabels } from "@/lib/report";
import { formatCreatedAt } from "@/lib/utils";
import type { ReportData } from "@/types/report/report";
import Link from "next/link";
import { Badge } from "../ui/badge";
import ReportActions from "./reportActions";
import SeeDecisionDialog from "./seeDecisionDialog";

interface Props {
  reports: ReportData[];
  isAdmin: boolean;
  onReportClosed: () => void;
}

function ReportsTable({ reports, isAdmin, onReportClosed }: Props) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b text-foreground/70">
          <tr>
            <th className="p-2 font-medium">Track</th>
            <th className="p-2 font-medium">Category</th>
            <th className="p-2 font-medium">Reported</th>
            <th className="p-2 text-center font-medium">Status</th>
            <th className="p-2 text-center font-medium">Decision</th>
            <th className="p-2" aria-label="Actions" />
          </tr>
        </thead>
        <tbody className="divide-y">
          {reports.map(report => (
            <tr key={report.reportId}>
              <td className="min-w-40 p-2 break-words">
                {report.status === "approved" ? (
                  <span className="font-semibold">{report.trackTitle}</span>
                ) : (
                  <Link href={`/tracks/${report.trackId}`} className="font-semibold hover:underline">
                    {report.trackTitle}
                  </Link>
                )}
              </td>
              <td className="p-2 whitespace-nowrap">{getReportCategoryLabel(report.category)}</td>
              <td className="p-2 whitespace-nowrap">{formatCreatedAt(report.createdAt)}</td>
              <td className="p-2 text-center">
                <Badge variant={report.status === "pending" ? "default" : "outline"}>
                  {reportStatusLabels[report.status]}
                </Badge>
              </td>
              <td className="p-2 text-center">
                {report.decision !== null && (
                  <SeeDecisionDialog
                    decision={report.decision}
                    statusLabel={reportStatusLabels[report.status]}
                  />
                )}
              </td>
              <td className="p-2">
                {report.status === "pending" && (
                  <ReportActions
                    reportId={report.reportId}
                    isAdmin={isAdmin}
                    onReportClosed={onReportClosed}
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ReportsTable;
