export type PackagePermission = "summary_only" | "documents_view" | "documents_download";

export interface AccessGrantRow {
  id: string;
  package_id: string;
  founder_id: string;
  investor_id: string | null;
  recipient_email: string | null;
  share_id: string | null;
  permission: PackagePermission;
  expires_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

const permissionRank: Record<PackagePermission, number> = {
  summary_only: 1,
  documents_view: 2,
  documents_download: 3
};

export function isGrantActive(grant: Pick<AccessGrantRow, "revoked_at" | "expires_at">): boolean {
  if (grant.revoked_at) return false;
  if (!grant.expires_at) return true;
  return new Date(grant.expires_at).getTime() > Date.now();
}

export function permissionAllowsAtLeast(
  grantPermission: PackagePermission,
  required: PackagePermission
): boolean {
  return permissionRank[grantPermission] >= permissionRank[required];
}

export function signedUrlTtlSeconds(permission: PackagePermission, purpose: "view" | "download"): number {
  if (permission === "documents_download") return purpose === "download" ? 3600 : 900;
  if (permission === "documents_view") return 600;
  return 0;
}
