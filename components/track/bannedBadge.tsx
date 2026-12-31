"use client";

import { banReasonEndpoint } from "@/constants/api";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { getReportCategoryLabel } from "@/lib/report";
import type { BanReasonData } from "@/types/track/track";
import { Info } from "phosphor-react";
import { useContext, useState } from "react";
import { Badge } from "../ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Spinner } from "../ui/spinner";

function BannedBadge({ trackId }: { trackId: number }) {
  const userContext = useContext(UserContext);
  const [banReason, setBanReason] = useState<BanReasonData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = async () => {
    setIsOpen(true);
    if (banReason !== null) {
      return;
    }

    setIsLoading(true);
    const response = await userContext.protectedFetch(banReasonEndpoint(trackId), {
      method: "GET",
    });
    if (!isRequestError(response)) {
      setBanReason(await response.json());
    }
    setIsLoading(false);
  };

  return (
    <>
      <Badge
        variant="destructive"
        className="cursor-pointer hover:bg-destructive/20"
        render={<button type="button" onClick={handleOpen} />}
      >
        Banned
        <Info />
      </Badge>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Banned track</DialogTitle>
            <DialogDescription className="text-foreground">
              This track was banned after a report. Only you can see and play it. This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          {isLoading && (
            <div className="flex w-full justify-center"><Spinner className="size-8" /></div>
          )}
          {!isLoading && banReason === null && (
            <p className="text-sm text-destructive">Unable to load the ban reason.</p>
          )}
          {!isLoading && banReason !== null && (
            <div className="flex min-w-0 flex-col gap-2 text-sm">
              <p>
                <span className="font-semibold">Category: </span>
                {getReportCategoryLabel(banReason.category)}
              </p>
              <p className="break-words whitespace-pre-wrap">
                <span className="font-semibold">Reason: </span>
                {banReason.reason}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export default BannedBadge;
