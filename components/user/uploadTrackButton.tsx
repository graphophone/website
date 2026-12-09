"use client";

import { UserContext } from "@/context/userContext";
import Link from "next/link";
import { UploadSimple } from "phosphor-react";
import { useContext } from "react";
import { ProfileSectionButton } from "./profileSection";

function UploadTrackButton({ userId }: { userId: number }) {
  const userContext = useContext(UserContext);

  if (userContext.user?.userId !== userId) {
    return null;
  }

  return (
    <ProfileSectionButton
      icon={<UploadSimple />}
      label="Upload track"
      nativeButton={false}
      render={<Link href="/upload-track" />}
    />
  );
}

export default UploadTrackButton;
