"use client";

import { formatCreatedAt } from "@/lib/utils";
import type { ReportDecisionData } from "@/types/report/report";
import { useState } from "react";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

interface Props {
  decision: ReportDecisionData;
  statusLabel: string;
}

function SeeDecisionDialog({ decision, statusLabel }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button variant="outline" className="cursor-pointer" onClick={() => setIsOpen(true)}>
        See decision
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{statusLabel}</DialogTitle>
            <DialogDescription className="text-foreground">
              {decision.adminEmail !== null && `${decision.adminEmail}, `}
              {formatCreatedAt(decision.createdAt)}
            </DialogDescription>
          </DialogHeader>
          <p className="min-w-0 text-sm break-words whitespace-pre-wrap">{decision.reason}</p>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default SeeDecisionDialog;
