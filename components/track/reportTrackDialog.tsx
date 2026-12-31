"use client";

import { createReportEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { reportCategoryLabels } from "@/lib/report";
import { ReportForm, reportSchema } from "@/types/report/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { NativeSelect, NativeSelectOption } from "../ui/native-select";
import { SubmitButton } from "../formActions";

const defaultValues = {
  category: undefined,
  customCategory: "",
};

interface Props {
  trackId: number;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

function ReportTrackDialog({ trackId, isOpen, onOpenChange }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ReportForm>({
    resolver: zodResolver(reportSchema),
    defaultValues,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });
  const category = useWatch({ control: form.control, name: "category" });

  const handleOpenChange = (isOpen: boolean) => {
    form.reset(defaultValues);
    onOpenChange(isOpen);
  };

  const handleSubmit = async (data: ReportForm) => {
    setIsLoading(true);
    const response = await userContext.protectedFetch(createReportEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        trackId,
        category: data.category === "other" ? data.customCategory : data.category,
      }),
    });
    setIsLoading(false);

    if (isRequestError(response)) {
      toastContext.show({
        title: "Failed to report track",
        description: response.status === 409 ?
          "You have already reported this track" :
          "Try again later",
        type: "error",
      });
      return;
    }

    toastContext.show({
      title: "Track reported",
      type: "success",
    });
    handleOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <DialogHeader>
            <DialogTitle>Report track</DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <Controller
              name="category"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="category">
                    Category
                  </FieldLabel>
                  <NativeSelect
                    {...field}
                    value={field.value ?? ""}
                    id="category"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                  >
                    <NativeSelectOption value="" disabled>
                      Select a category
                    </NativeSelectOption>
                    {Object.entries(reportCategoryLabels).map(([value, label]) => (
                      <NativeSelectOption key={value} value={value}>
                        {label}
                      </NativeSelectOption>
                    ))}
                    <NativeSelectOption value="other">
                      Other
                    </NativeSelectOption>
                  </NativeSelect>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {category === "other" && (
              <Controller
                name="customCategory"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="customCategory">
                      Your category
                    </FieldLabel>
                    <Input
                      {...field}
                      id="customCategory"
                      aria-invalid={fieldState.invalid}
                      placeholder="At most 16 characters"
                      autoComplete="off"
                      className="placeholder:text-foreground/50"
                      disabled={isLoading}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            )}
          </FieldGroup>
          <DialogFooter>
            <SubmitButton isLoading={isLoading}>Report</SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default ReportTrackDialog;
