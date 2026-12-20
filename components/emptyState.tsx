import { cn } from "@/lib/utils";
import { Tray } from "phosphor-react";

interface Props {
  label: string;
  className?: string;
}

function EmptyState({ label, className }: Props) {
  return (
    <div className={cn("flex w-full grow flex-col items-center justify-center gap-3 py-12 text-center", className)}>
      <Tray size={40} className="text-foreground/50" />
      <p className="text-sm text-foreground/70">{label}</p>
    </div>
  );
}

export default EmptyState;
