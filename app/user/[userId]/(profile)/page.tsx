import RecentActions from "@/components/action/recentActions";
import ProfileSection from "@/components/user/profileSection";
import { recentUserActionsEndpoint } from "@/constants/api";
import { isRequestError } from "@/lib/error";
import { FullUserData } from "@/types/user/profile";
import { notFound } from "next/navigation";

async function UserProfilePage({ params }: { params: Promise<{ userId: number }> }) {
  const { userId } = await params;
  const res = await fetch(`${process.env.API_INTERNAL_URL}/users/${userId}`);
  if (isRequestError(res)) {
    notFound();
  }
  const profile: FullUserData = await res.json();

  return (
    <ProfileSection title="Recent activity">
      <RecentActions
        endpoint={recentUserActionsEndpoint(profile.userId)}
        emptyText={`${profile.username} doesn't have any recent activity yet`}
      />
    </ProfileSection>
  );
}

export default UserProfilePage;
