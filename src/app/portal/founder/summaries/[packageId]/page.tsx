import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requirePortalUser } from "@/lib/portal-auth";

type Props = { params: Promise<{ packageId: string }> };

export default async function PackageVersionHistoryPage({ params }: Props) {
  const { packageId } = await params;
  const { user } = await requirePortalUser("founder");
  const supabase = await createClient();

  const { data: pkg } = await supabase
    .from("packages")
    .select("id,version,status,readiness_score,created_at,updated_at")
    .eq("id", packageId)
    .eq("founder_id", user.id)
    .maybeSingle();

  if (!pkg) notFound();

  const { data: versions } = await supabase
    .from("package_versions")
    .select("id,version,snapshot,created_at")
    .eq("package_id", packageId)
    .order("version", { ascending: false });

  return (
    <div>
      <Link href="/portal/founder/summaries" className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim hover:text-noj-white">
        ← All packages
      </Link>
      <h1 className="font-display mt-6 text-2xl tracking-tight text-ink">Version history</h1>
      <p className="mt-2 font-[family-name:var(--font-dm-mono)] text-sm text-noj-dim">
        Package {pkg.id.slice(0, 8)}… · Current v{pkg.version} · Readiness {pkg.readiness_score} ·{" "}
        <span className="capitalize">{String(pkg.status).replaceAll("_", " ")}</span>
      </p>
      <ul className="mt-8 space-y-4">
        {(versions ?? []).length ? (
          (versions ?? []).map((v) => (
            <li key={v.id} className="rounded-2xl border border-noj-line p-5">
              <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">
                v{v.version} · {new Date(v.created_at as string).toLocaleString()}
              </p>
              <pre className="mt-3 max-h-64 overflow-auto rounded-lg bg-noj-white/5 p-3 text-xs text-noj-white/80">
                {JSON.stringify(v.snapshot, null, 2)}
              </pre>
            </li>
          ))
        ) : (
          <li className="rounded-2xl border border-noj-line p-6 text-sm text-noj-dim">No archived versions yet.</li>
        )}
      </ul>
    </div>
  );
}
