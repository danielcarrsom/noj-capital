"use client";

import { FormEvent, useEffect, useState } from "react";
import { useAdminApi, adminFetch } from "@/hooks/use-admin-api";
import { AdminButton, AdminCard, AdminError, AdminSkeleton, useAdminToast } from "@/components/admin/ui";

type ProfileData = {
  id: string;
  email?: string;
  admin_display_name: string | null;
  admin_avatar_url: string | null;
};

export function ProfilePanel() {
  const { toast } = useAdminToast();
  const { data, error, loading, reload } = useAdminApi<ProfileData>("/api/admin/profile");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");

  useEffect(() => {
    if (data?.admin_display_name) setName(data.admin_display_name);
    if (data?.admin_avatar_url) setAvatar(data.admin_avatar_url);
  }, [data]);

  async function save(e: FormEvent) {
    e.preventDefault();
    const { error: err } = await adminFetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        admin_display_name: name,
        admin_avatar_url: avatar || null
      })
    });
    if (err) toast("error", err);
    else {
      toast("success", "Profile saved");
      reload();
    }
  }

  if (loading) return <AdminSkeleton rows={4} />;
  if (error) return <AdminError message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#fafafa]">My Profile</h1>
      <AdminCard title="Admin messaging identity">
        <p className="mb-4 text-sm text-[#a1a1aa]">
          Shown to users when you message as <strong className="text-white">NOJ Capital Admin</strong>.
        </p>
        <form onSubmit={save} className="space-y-4">
          <label className="block text-sm">
            <span className="text-[#71717a]">Display name</span>
            <input
              className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-white"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="NOJ Capital Admin"
            />
          </label>
          <label className="block text-sm">
            <span className="text-[#71717a]">Avatar URL</span>
            <input
              className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-white"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://…"
            />
          </label>
          <p className="text-xs text-[#52525b]">{data?.email}</p>
          <AdminButton type="submit">Save</AdminButton>
        </form>
      </AdminCard>
    </div>
  );
}
