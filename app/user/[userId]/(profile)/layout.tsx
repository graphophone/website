import { Card } from "@/components/ui/card";
import UserProfileCard from "@/components/user/profileCard";
import UserProfileSections from "@/components/user/profileSections";
import { isRequestError } from "@/lib/error";
import { FullUserData } from "@/types/user/profile";
import { notFound } from "next/navigation";
import React from "react";

interface Props {
  params: Promise<{ userId: string }>,
  children: React.ReactNode,
}

async function UserProfileLayout(props: Props) {
  const { userId } = await props.params;
  const res = await fetch(`${process.env.API_INTERNAL_URL}/users/${userId}`);
  if (isRequestError(res)) {
    notFound();
  }
  const profile: FullUserData = await res.json();
  return (
    <Card className="w-full py-0 gap-0 flex flex-col">
      <UserProfileCard profile={profile} />

      <UserProfileSections userId={Number(userId)} />

      <div className="flex w-full grow flex-col px-4 py-4 md:px-16">
        {props.children}
      </div>
    </Card>
  )
}

export default UserProfileLayout