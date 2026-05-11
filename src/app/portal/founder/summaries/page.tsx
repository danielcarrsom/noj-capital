import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function FounderSummariesPage() {
  const { user } = await requirePortalUser("founder");
  const supabase = await createClient();
  const { data: packages } = await supabase
    .from("packages")
    .select("id,status,readiness_score,version,created_at,updated_at")
    .eq("founder_id", user.id)
    .order("updated_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-2xl tracking-tight text-ink">Past summaries</h1>
      <p className="mt-2 text-sm text-noj-dim">Each row is an investor-ready package with version and NOJ Score.</p>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-noj-line">
        <table className="w-full min-w-[640px] text-left font-[family-name:var(--font-dm-mono)] text-sm">
          <thead className="border-b border-noj-line text-xs uppercase tracking-widest text-noj-dim">
            <tr>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Version</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {(packages ?? []).length ? (
              (packages ?? []).map((p) => (
                <tr key={p.id} className="border-b border-noj-line/60 last:border-0">
                  <td className="px-4 py-3 text-noj-white/90">{new Date(p.updated_at as string).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{p.readiness_score}</td>
                  <td className="px-4 py-3 capitalize">{String(p.status).replaceAll("_", " ")}</td>
                  <td className="px-4 py-3">v{p.version}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/portal/founder/summaries/${p.id}`} className="text-noj-white underline-offset-4 hover:underline">
                      Version history
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-noj-dim">
                  No packages yet. Start one from My package → step 2.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
