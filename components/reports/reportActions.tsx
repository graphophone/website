"use client";

import { cancelReportEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { useContext, useState } from "react";
import { Button } from "../ui/button";
import ReportDecisionDialog from "./reportDecisionDialog";

interface Props {
  reportId: number;
  isAdmin: boolean;
  onReportClosed: () => void;
}

function ReportActions({ reportId, isAdmin, onReportClosed }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [isLoading, setIsLoading] = useState(false);
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isDismissDialogOpen, setIsDismissDialogOpen] = useState(false);

  const handleCancel = async () => {
    setIsLoading(true);
    const response = await userContext.protectedFetch(cancelReportEndpoint(reportId), {
      method: "PATCH",
    });
    setIsLoading(false);

    const isAlreadyClosed = response.status === 404;
    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to cancel report",
        description: isAlreadyClosed ? "This report is already closed" : "Try again later",
        type: "error",
      });
    } else {
      toastContext.show({ title: "Report cancelled", type: "success" });
    }
    if (!isRequestError(response) || isAlreadyClosed) {
      onReportClosed();
    }
  };

  if (!isAdmin) {
    return (
      <div className="flex justify-end">
        <Button variant="outline" className="cursor-pointer" onClick={handleCancel} disabled={isLoading}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="flex justify-end gap-2">
      <Button variant="destructive" className="cursor-pointer" onClick={() => setIsApproveDialogOpen(true)}>
        Approve
      </Button>
      <Button variant="outline" className="cursor-pointer" onClick={() => setIsDismissDialogOpen(true)}>
        Dismiss
      </Button>
      <ReportDecisionDialog
        reportId={reportId}
        decision="approve"
        isOpen={isApproveDialogOpen}
        onOpenChange={setIsApproveDialogOpen}
        onReportClosed={onReportClosed}
      />
      <ReportDecisionDialog
        reportId={reportId}
        decision="dismiss"
        isOpen={isDismissDialogOpen}
        onOpenChange={setIsDismissDialogOpen}
        onReportClosed={onReportClosed}
      />
    </div>
  );
}

export default ReportActions;
