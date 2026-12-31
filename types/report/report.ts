export type ReportStatus = "pending" | "approved" | "dismissed" | "cancelled";

export interface ReportDecisionData {
    adminEmail: string | null;
    reason: string;
    createdAt: number;
}

export interface ReportData {
    reportId: number;
    trackId: number;
    trackTitle: string;
    category: string;
    status: ReportStatus;
    decision: ReportDecisionData | null;
    createdAt: number;
}

export interface ReportsPage {
    totalCount: number;
    reports: ReportData[];
}
