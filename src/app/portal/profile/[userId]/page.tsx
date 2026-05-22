import { PublicProfileView } from "@/components/portal/public-profile-view";
import { requirePortalUser } from "@/lib/portal-auth";

type PageProps = { params: Promise<{ userId: string }> };

export default async function PublicProfilePage({ params }: PageProps) {
  const { profile } = await requirePortalUser();
  const { userId } = await params;

  return (
    <div className="min-h-screen bg-[#060608] px-4 py-10 text-ink md:px-10">
      <PublicProfileView userId={userId} viewerRole={profile.role} />
    </div>
  );
}
