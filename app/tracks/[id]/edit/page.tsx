"use client"

import EditTrackForm from "@/components/track/editTrackForm";
import { trackEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { FullTrackData } from "@/types/track/track";
import { useParams, useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { Spinner } from "@/components/ui/spinner";

function EditTrackPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const [trackData, setTrackData] = useState<FullTrackData | null>(null);

  useEffect(() => {
    if (userContext.isLoading) {
      return;
    }

    (async () => {
      const response = await userContext.protectedFetch(trackEndpoint(Number(id)), {
        method: "GET",
      });

      if (isRequestError(response)) {
        toastContext.show({
          title: "Track not found",
          description: "Try again later",
          type: "error",
        });
        router.push("/");
        return;
      }

      const data: FullTrackData = await response.json();
      if (!data.uploader || userContext.user?.userId !== data.uploader.userId) {
        router.push(`/tracks/${id}`);
        return;
      }
      setTrackData(data);
    })();
  }, [id, router, toastContext, userContext]);

  if (!trackData) {
    return (
      <div className="w-full h-full flex justify-center items-center">
        <Spinner className="size-32" />
      </div>
    );
  }

  return (
    <div className="w-full h-full flex justify-center items-center">
      <EditTrackForm trackData={trackData} />
    </div>
  );
}

export default EditTrackPage;
