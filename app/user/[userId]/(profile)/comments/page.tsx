import ProfileSection from "@/components/user/profileSection";
import UserComments from "@/components/user/userComments";
import { isRequestError } from "@/lib/error";
import { FullUserData } from "@/types/user/profile";
import { notFound } from "next/navigation";

async function UserProfileCommentsPage({ params }: { params: Promise<{ userId: number }> }) {
  const { userId } = await params;
  const res = await fetch(`${process.env.API_INTERNAL_URL}/users/${userId}`);
  if (isRequestError(res)) {
    notFound();
  }
  const profile: FullUserData = await res.json();

  return (
    <ProfileSection title="Comments">
      <UserComments profile={profile} />
    </ProfileSection>
  );
}

export default UserProfileCommentsPage;
