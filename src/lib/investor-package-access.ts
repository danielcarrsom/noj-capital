import type { SupabaseClient } from "@supabase/supabase-js";
import {
  type AccessGrantRow,
  isGrantActive,
  permissionAllowsAtLeast,
  type PackagePermission
} from "@/lib/package-access";

export async function getLatestActiveGrantForInvestor(
  admin: SupabaseClient,
  investorId: string,
  packageId: string
): Promise<AccessGrantRow | null> {
  const { data, error } = await admin
    .from("package_access_grants")
    .select("*")
    .eq("investor_id", investorId)
    .eq("package_id", packageId)
    .order("created_at", { ascending: false })
    .limit(5);

  if (error || !data?.length) return null;
  const row = data.find((g: AccessGrantRow) => isGrantActive(g));
  return row ?? null;
}

export function assertPermission(grant: AccessGrantRow, required: PackagePermission): boolean {
  return permissionAllowsAtLeast(grant.permission, required);
}
