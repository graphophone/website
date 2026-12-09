import UserPlaylistsSection from "@/components/user/userPlaylistsSection";
import { isRequestError } from "@/lib/error";
import { FullUserData } from "@/types/user/profile";
import { notFound } from "next/navigation";

async function UserProfilePlaylistsPage({ params }: { params: Promise<{ userId: number }> }) {
  const { userId } = await params;
  const res = await fetch(`${process.env.API_INTERNAL_URL}/users/${userId}`);
  if (isRequestError(res)) {
    notFound();
  }
  const profile: FullUserData = await res.json();

  return <UserPlaylistsSection profile={profile} />;
}

export default UserProfilePlaylistsPage;
