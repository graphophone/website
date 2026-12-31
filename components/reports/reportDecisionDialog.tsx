"use client";

import { approveReportEndpoint, dismissReportEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { ReportDecisionForm, reportDecisionSchema } from "@/types/report/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Field, FieldError, FieldLabel } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { SubmitButton } from "../formActions";

const decisions = {
  approve: {
    getEndpoint: approveReportEndpoint,
    title: "Approve report",
    description: "The track will be banned and all its pending reports approved. " +
      "This can't be undone. The track's owner will see the reason.",
    submitLabel: "Approve",
    success: "Report approved",
    error: "Failed to approve report",
  },
  dismiss: {
    getEndpoint: dismissReportEndpoint,
    title: "Dismiss report",
    description: "The track will stay available. The user who reported it will see the reason.",
    submitLabel: "Dismiss",
    success: "Report dismissed",
    error: "Failed to dismiss report",
  },
};

const defaultValues: ReportDecisionForm = {
  reason: "",
};

interface Props {
  reportId: number;
  decision: keyof typeof decisions;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onReportClosed: () => void;
}

function ReportDecisionDialog({ reportId, decision, isOpen, onOpenChange, onReportClosed }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [isLoading, setIsLoading] = useState(false);
  const { getEndpoint, title, description, submitLabel, success, error } = decisions[decision];

  const form = useForm<ReportDecisionForm>({
    resolver: zodResolver(reportDecisionSchema),
    defaultValues,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const handleOpenChange = (isOpen: boolean) => {
    form.reset(defaultValues);
    onOpenChange(isOpen);
  };

  const handleSubmit = async (data: ReportDecisionForm) => {
    setIsLoading(true);
    const response = await userContext.protectedFetch(getEndpoint(reportId), {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ reason: data.reason }),
    });
    setIsLoading(false);

    const isAlreadyClosed = response.status === 404;
    if (isRequestError(response)) {
      toastContext.show({
        title: error,
        description: isAlreadyClosed ? "This report is already closed" : "Try again later",
        type: "error",
      });
    } else {
      toastContext.show({ title: success, type: "success" });
    }
    if (!isRequestError(response) || isAlreadyClosed) {
      handleOpenChange(false);
      onReportClosed();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className="text-foreground">{description}</DialogDescription>
          </DialogHeader>
          <Controller
            name="reason"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="reason">
                  Reason
                </FieldLabel>
                <Textarea
                  {...field}
                  id="reason"
                  aria-invalid={fieldState.invalid}
                  disabled={isLoading}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <DialogFooter>
            <SubmitButton isLoading={isLoading}>{submitLabel}</SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default ReportDecisionDialog;
