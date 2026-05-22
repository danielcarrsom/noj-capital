"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminButton,
  AdminCard,
  AdminError,
  AdminSkeleton,
  useAdminToast
} from "@/components/admin/ui";

export function AdminProfileView() {
  const { toast } = useAdminToast();
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/profile");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed");
      setDisplayName(json.data?.admin_display_name ?? "");
      setAvatarUrl(json.data?.admin_avatar_url ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        admin_display_name: displayName,
        admin_avatar_url: avatarUrl
      })
    });
    if (!res.ok) {
      toast("error", "Save failed");
      return;
    }
    toast("success", "Profile saved");
  }

  if (loading) return <AdminSkeleton rows={4} />;
  if (error) return <AdminError message={error} onRetry={() => void load()} />;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">My Profile</h1>
        <p className="mt-1 text-sm text-[#a1a1aa]">How you appear when messaging as NOJ Capital Admin</p>
      </header>

      <AdminCard>
        <label className="block text-xs text-[#71717a]">Display name</label>
        <input
          className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] px-3 py-2 text-white"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="NOJ Capital Admin"
        />
        <label className="mt-4 block text-xs text-[#71717a]">Avatar URL</label>
        <input
          className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] px-3 py-2 text-white"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          placeholder="https://…"
        />
        <AdminButton className="mt-6" onClick={() => void save()}>
          Save
        </AdminButton>
      </AdminCard>
    </div>
  );
}
