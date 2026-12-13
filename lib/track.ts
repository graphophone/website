import type { TrackUploadStatus } from "@/types/track/track";

export const uploadStatusLabels: Record<TrackUploadStatus, string> = {
  audio_not_uploaded: "Audio not uploaded",
  waiting_for_processing: "Waiting for processing",
  processing_started: "Processing",
  uploaded: "Uploaded",
  upload_failed: "Upload failed",
};

export function canReuploadAudio(uploadStatus: TrackUploadStatus) {
  return uploadStatus === "audio_not_uploaded" || uploadStatus === "upload_failed";
}

export function canDeleteTrack(uploadStatus: TrackUploadStatus) {
  return uploadStatus === "uploaded" || canReuploadAudio(uploadStatus);
}
