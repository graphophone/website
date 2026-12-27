"use client"

import { notifyUploadAvatarEndpoint, notifyUploadBannerEndpoint, removeAvatarEndpoint, removeBannerEndpoint, requestUploadAvatarEndpoint, requestUploadBannerEndpoint, updateMeEndpoint } from "@/constants/api";
import { AssetContext } from "@/context/assetContext";
import { ToastContext } from "@/context/toastContext";
import { UserContext } from "@/context/userContext";
import { isRequestError } from "@/lib/error";
import { EditProfileForm, editProfileSchema } from "@/types/settings/forms";
import { FullUserData } from "@/types/user/profile";
import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FormActions, ResetButton, SubmitButton } from "@/components/formActions";
import EditProfileImageForm from "./editImageForm";
import EditProfileInformationForm from "./editProfileInformationForm";

interface Props {
  fullProfile: FullUserData,
}

function EditProfileForms({ fullProfile }: Props) {
  const userContext = useContext(UserContext);
  const toastContext = useContext(ToastContext);
  const assetContext = useContext(AssetContext);
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [selectedBanner, setSelectedBanner] = useState<File | null>(null);
  const [savedAvatar, setSavedAvatar] = useState<string | null>(fullProfile.avatarUrl);
  const [savedBanner, setSavedBanner] = useState<string | null>(fullProfile.bannerUrl);
  const [resolvedAvatar, setResolvedAvatar] = useState<string | null>(fullProfile.avatarUrl);
  const [resolvedBanner, setResolvedBanner] = useState<string | null>(fullProfile.bannerUrl);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<EditProfileForm>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      username: fullProfile.username,
      email: fullProfile.email ?? "",
      firstName: fullProfile.firstName ?? "",
      lastName: fullProfile.lastName ?? "",
      bio: fullProfile.bio ?? "",
      country: fullProfile.country ?? "",
      city: fullProfile.city ?? "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const resolveImage = (image: File | null, setResolvedImage: (image: string | null) => void) => {
    if (!image) {
      return;
    }
    const fileReader = new FileReader();
    fileReader.readAsDataURL(image);
    fileReader.onload = () => {
      if (typeof fileReader.result === "string") {
        setResolvedImage(fileReader.result);
      }
    };
  };

  useEffect(() => {
    resolveImage(selectedAvatar, setResolvedAvatar);
  }, [selectedAvatar]);

  useEffect(() => {
    resolveImage(selectedBanner, setResolvedBanner);
  }, [selectedBanner]);

  const uploadAsset = async (
    asset: File | null,
    endpoints: {
      requestUploadEndpoint: string,
      notifyUploadEndpoint: string,
      removeEndpoint: string,
    },
  ) => {
    const error = await assetContext.uploadAsset(endpoints, asset);
    return {
      success: error === null || error === "remove_success",
    };
  };

  const handleSubmit = async (data: EditProfileForm) => {
    setIsLoading(true);
    const profileRequest = userContext.protectedFetch(updateMeEndpoint, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: {
        "Content-Type": "application/json",
      },
    }).then(response => ({
      success: !isRequestError(response),
    }));

    const requests = [
      profileRequest,
      ...(resolvedAvatar !== savedAvatar ? [
        uploadAsset(selectedAvatar, {
          requestUploadEndpoint: requestUploadAvatarEndpoint,
          notifyUploadEndpoint: notifyUploadAvatarEndpoint,
          removeEndpoint: removeAvatarEndpoint,
        }),
      ] : []),
      ...(resolvedBanner !== savedBanner ? [
        uploadAsset(selectedBanner, {
          requestUploadEndpoint: requestUploadBannerEndpoint,
          notifyUploadEndpoint: notifyUploadBannerEndpoint,
          removeEndpoint: removeBannerEndpoint,
        }),
      ] : []),
    ];
    const results = await Promise.all(requests);
    const successful = results.some(result => result.success);
    const failed = results.some(result => !result.success);

    if (failed) {
      toastContext.show({
        title: "Some profile changes failed",
        description: "Try again later",
        type: "error",
      });
    }
    if (successful) {
      toastContext.show({
        title: "Profile changes saved",
        type: "success",
      });
    }

    if (results[0].success) {
      form.reset(data);
    }
    const isUsernameUpdated = results[0].success && data.username !== userContext.user?.username;
    const isAvatarUpdated = resolvedAvatar !== savedAvatar && results[1]?.success;
    if (isAvatarUpdated) {
      setSavedAvatar(resolvedAvatar);
      setSelectedAvatar(null);
    }
    if (isUsernameUpdated || isAvatarUpdated) {
      void userContext.refreshAccount();
    }
    const bannerResultIndex = resolvedAvatar !== savedAvatar ? 2 : 1;
    if (resolvedBanner !== savedBanner && results[bannerResultIndex]?.success) {
      setSavedBanner(resolvedBanner);
      setSelectedBanner(null);
    }
    setIsLoading(false);
  };

  const reset = () => {
    form.reset();
    setResolvedAvatar(savedAvatar);
    setResolvedBanner(savedBanner);
    setSelectedAvatar(null);
    setSelectedBanner(null);
  };

  return (
    <form className="w-full" onSubmit={form.handleSubmit(handleSubmit)}>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Edit profile information</CardTitle>
        </CardHeader>
        <EditProfileImageForm
          avatarUrl={fullProfile.avatarUrl}
          bannerUrl={fullProfile.bannerUrl}
          resolvedAvatar={resolvedAvatar}
          resolvedBanner={resolvedBanner}
          onAvatarChange={image => {
            setSelectedAvatar(image);
            if (!image) {
              setResolvedAvatar(null);
            }
          }}
          onBannerChange={image => {
            setSelectedBanner(image);
            if (!image) {
              setResolvedBanner(null);
            }
          }}
        />
        <EditProfileInformationForm form={form} />
        <CardFooter>
          <FormActions>
            <SubmitButton isLoading={isLoading}>Save</SubmitButton>
            <ResetButton onReset={reset} disabled={isLoading} />
          </FormActions>
        </CardFooter>
      </Card>
    </form>
  );
}

export default EditProfileForms;
