import UserTracks from "@/components/user/userTracks";
import { userListeningHistoryEndpoint } from "@/constants/api";
import { isRequestError } from "@/lib/error";
import { FullUserData } from "@/types/user/profile";
import { notFound } from "next/navigation";

async function UserProfileListeningHistoryPage({ params }: { params: Promise<{ userId: number }> }) {
  const { userId } = await params;
  const res = await fetch(`${process.env.API_INTERNAL_URL}/users/${userId}`);
  if (isRequestError(res)) {
    notFound();
  }
  const profile: FullUserData = await res.json();

  return (
    <UserTracks
      endpoint={userListeningHistoryEndpoint(profile.userId)}
      emptyText={`${profile.username} hasn't listened to any tracks yet`}
    />
  );
}

export default UserProfileListeningHistoryPage;
