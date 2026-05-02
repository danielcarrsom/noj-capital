import { FounderProfileForm } from "@/components/portal/founder-profile-form";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function FounderProfilePage() {
  await requirePortalUser("founder");
  return (
    <div>
      <h1 className="text-2xl font-semibold">My profile</h1>
      <p className="mt-2 text-sm text-noj-dim">Company and founder details sync to your packages and marketplace matching.</p>
      <div className="mt-8 max-w-xl">
        <FounderProfileForm />
      </div>
    </div>
  );
}
