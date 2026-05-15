import { FounderProfileForm } from "@/components/portal/founder-profile-form";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function FounderProfilePage() {
  await requirePortalUser("founder");
  return (
    <div>
      <h1 className="font-display text-3xl font-light tracking-tight text-ink md:text-4xl">My profile</h1>
      <p className="mt-2 text-sm text-ink-muted">Company and founder details sync to your packages and marketplace matching.</p>
      <div className="mt-8 max-w-xl">
        <FounderProfileForm />
      </div>
    </div>
  );
}
