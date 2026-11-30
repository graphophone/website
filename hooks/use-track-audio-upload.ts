import { notifyUploadTrackAudioEndpoint, requestUploadTrackAudioEndpoint } from "@/constants/api";
import { AssetContext } from "@/context/assetContext";
import { ToastContext } from "@/context/toastContext";
import { useContext } from "react";

export function useTrackAudioUpload() {
  const assetContext = useContext(AssetContext);
  const toastContext = useContext(ToastContext);

  const uploadTrackAudio = async (trackId: number, audio: File) => {
    const uploadError = await assetContext.uploadAsset({
      requestUploadEndpoint: requestUploadTrackAudioEndpoint(trackId),
      notifyUploadEndpoint: notifyUploadTrackAudioEndpoint(trackId),
      removeEndpoint: 'never used',
    }, audio);

    if (uploadError === "remove_fail") {
      toastContext.show({
        title: "Failed to remove audio",
        type: "error",
      });
    } else if (uploadError === "request_upload_fail") {
      toastContext.show({
        title: "Failed to request upload audio",
        type: "error",
      });
    } else if (uploadError === "upload_fail") {
      toastContext.show({
        title: "Failed to upload audio",
        type: "error",
      });
    } else if (uploadError === "notify_upload_fail") {
      toastContext.show({
        title: "Failed to notify upload audio",
        type: "error",
      });
    }

    return uploadError;
  };

  return { uploadTrackAudio };
}
