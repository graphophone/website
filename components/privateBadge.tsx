import { cn } from "@/lib/utils";
import { Lock } from "phosphor-react";
import { Badge } from "./ui/badge";

function PrivateBadge({ className }: { className?: string }) {
  return (
    <Badge variant="outline" className={cn("shrink-0 text-foreground", className)}>
      <Lock />
      Private
    </Badge>
  );
}

export default PrivateBadge;
