import ProfileSection from "@/components/user/profileSection";
import UploadTrackButton from "@/components/user/uploadTrackButton";
import UserTracks from "@/components/user/userTracks";
import { userTracksEndpoint } from "@/constants/api";
import { isRequestError } from "@/lib/error";
import { FullUserData } from "@/types/user/profile";
import { notFound } from "next/navigation";

async function UserProfileTracksPage({ params }: { params: Promise<{ userId: number }> }) {
  const { userId } = await params;
  const res = await fetch(`${process.env.API_INTERNAL_URL}/users/${userId}`);
  if (isRequestError(res)) {
    notFound();
  }
  const profile: FullUserData = await res.json();

  return (
    <ProfileSection title="Tracks" actions={<UploadTrackButton userId={profile.userId} />}>
      <UserTracks
        endpoint={userTracksEndpoint(profile.userId)}
        emptyText={`${profile.username} hasn't uploaded any tracks yet`}
      />
    </ProfileSection>
  );
}

export default UserProfileTracksPage;
