"use client"

import EditProfileForms from "@/components/settings/profile/editProfileForms";
import { Spinner } from "@/components/ui/spinner";
import { myFullUserEndpoint } from "@/constants/api";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext"
import { isRequestError } from "@/lib/error";
import { FullUserData } from "@/types/user/profile";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react"

function ProfileSettingsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [fullProfile, setFullProfile] = useState<FullUserData | null>(null);
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const router = useRouter();

  useEffect(() => {
    setIsLoading(true);
    setFullProfile(null);
    (async () => {
      const res = await userContext.protectedFetch(myFullUserEndpoint, {
        method: "GET",
      });
    
      if (isRequestError(res)) {
        toastContext.show({
          title: "Failed to get profile data",
          description: "Try again later",
          type: "error",
        });
        router.push(`/user/${userContext.user?.userId}`);
      }

      const profileData: FullUserData = await res.json();
      setFullProfile(profileData);

      setIsLoading(false);
    })();
  }, []);

  if (isLoading) {
    return <div className="flex w-full justify-center"><Spinner className="size-16" /></div>;
  }

  if (!fullProfile) {
    return <></>;
  }

  return <EditProfileForms fullProfile={fullProfile} />;
}

export default ProfileSettingsPage