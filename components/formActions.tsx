import { cn } from "@/lib/utils";
import React from "react";
import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";

type ButtonProps = Omit<React.ComponentProps<typeof Button>, "type" | "onClick">;

export function FormActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("my-2 flex w-full items-center justify-end gap-3", className)}
      {...props}
    />
  );
}

export function SubmitButton({
  isLoading,
  className,
  children,
  ...props
}: ButtonProps & { isLoading: boolean }) {
  return (
    <Button
      type="submit"
      className={cn("relative min-w-24 cursor-pointer", className)}
      aria-busy={isLoading}
      onClick={event => {
        if (isLoading) {
          event.preventDefault();
        }
      }}
      {...props}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Spinner />
        </div>
      )}
      <span className={cn(isLoading && "opacity-0")}>{children}</span>
    </Button>
  );
}

export function ResetButton({
  className,
  onReset,
  ...props
}: ButtonProps & { onReset: () => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      className={cn("min-w-24 cursor-pointer", className)}
      onClick={onReset}
      {...props}
    >
      Reset
    </Button>
  );
}
