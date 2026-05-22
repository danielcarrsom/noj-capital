"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminAvatarUpload } from "@/components/admin/admin-avatar-upload";
import {
  AdminButton,
  AdminCard,
  AdminError,
  AdminSkeleton,
  useAdminToast
} from "@/components/admin/ui";

const DEFAULT_DISPLAY_NAME = "NOJ Capital Admin";
const DEFAULT_TITLE = "Platform Administrator";
const BIO_MAX = 500;

type AdminProfileData = {
  id: string;
  email?: string;
  full_name: string | null;
  title: string | null;
  bio: string | null;
  linkedin_url: string | null;
  avatar_url: string | null;
};

const inputClass =
  "mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm text-[#fafafa] placeholder:text-[#52525b] focus:border-[rgba(244,244,246,0.2)] focus:outline-none";
const labelClass = "block text-xs font-medium uppercase tracking-wider text-[#71717a]";

export function AdminProfileView() {
  const { toast } = useAdminToast();
  const [profile, setProfile] = useState<AdminProfileData | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/profile");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to load profile");
      setProfile(json.data as AdminProfileData);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function setField<K extends keyof AdminProfileData>(key: K, value: AdminProfileData[K]) {
    setProfile((p) => (p ? { ...p, [key]: value } : p));
  }

  async function persistAvatar(url: string) {
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatar_url: url })
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return { ok: false, error: (json as { error?: string }).error ?? "Could not save photo." };
    }
    return { ok: true };
  }

  async function save() {
    if (!profile) return;
    setSaving(true);
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: profile.full_name?.trim() || null,
        title: profile.title?.trim() || null,
        bio: profile.bio?.trim() || null,
        linkedin_url: profile.linkedin_url?.trim() || null,
        avatar_url: profile.avatar_url || null
      })
    });
    setSaving(false);
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      toast("error", (json as { error?: string }).error ?? "Save failed");
      return;
    }
    const json = await res.json();
    setProfile(json.data as AdminProfileData);
    toast("success", "Profile saved");
  }

  if (loading) return <AdminSkeleton rows={6} />;
  if (error) return <AdminError message={error} onRetry={() => void load()} />;
  if (!profile) return null;

  const displayName = profile.full_name?.trim() || DEFAULT_DISPLAY_NAME;
  const displayTitle = profile.title?.trim() || DEFAULT_TITLE;
  const bioLen = (profile.bio ?? "").length;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header>
        <h1 className="font-display text-2xl font-light tracking-tight text-[#fafafa]">My Profile</h1>
        <p className="mt-1 text-sm text-[#a1a1aa]">
          How you appear when messaging as NOJ Capital Admin
        </p>
      </header>

      <AdminCard title="Profile photo">
        <AdminAvatarUpload
          userId={profile.id}
          value={profile.avatar_url ?? ""}
          onChange={(url) => setField("avatar_url", url)}
          onPersist={persistAvatar}
        />
      </AdminCard>

      <AdminCard title="Account identity">
        <div className="space-y-4">
          <label className={labelClass}>
            Display name
            <input
              className={inputClass}
              value={profile.full_name ?? ""}
              onChange={(e) => setField("full_name", e.target.value)}
              placeholder={DEFAULT_DISPLAY_NAME}
            />
          </label>
          <label className={labelClass}>
            Title
            <input
              className={inputClass}
              value={profile.title ?? ""}
              onChange={(e) => setField("title", e.target.value)}
              placeholder={DEFAULT_TITLE}
            />
          </label>
          <label className={labelClass}>
            Email
            <input
              disabled
              className={`${inputClass} cursor-not-allowed opacity-60`}
              value={profile.email ?? ""}
            />
          </label>
        </div>
      </AdminCard>

      <AdminCard title="Personal">
        <div className="space-y-4">
          <label className={labelClass}>
            Bio
            <textarea
              maxLength={BIO_MAX}
              rows={4}
              className={inputClass}
              value={profile.bio ?? ""}
              onChange={(e) => setField("bio", e.target.value)}
              placeholder="Short intro for your admin profile"
            />
            <span className="mt-1 block text-xs text-[#52525b]">
              {bioLen}/{BIO_MAX}
            </span>
          </label>
          <label className={labelClass}>
            LinkedIn URL
            <input
              type="url"
              className={inputClass}
              value={profile.linkedin_url ?? ""}
              onChange={(e) => setField("linkedin_url", e.target.value)}
              placeholder="https://linkedin.com/in/…"
            />
          </label>
        </div>
      </AdminCard>

      <aside className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <p className="text-xs font-medium uppercase tracking-wider text-[#71717a]">Preview</p>
        <div className="mt-4 flex items-center gap-4">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatar_url}
              alt=""
              className="h-14 w-14 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[rgba(244,244,246,0.08)] font-display text-xl font-light text-[#fafafa]">
              N
            </span>
          )}
          <div>
            <p className="text-lg font-semibold text-[#fafafa]">{displayName}</p>
            <p className="text-sm text-[#a1a1aa]">{displayTitle}</p>
            <p className="mt-1 text-xs text-[#71717a]">NOJ Capital</p>
          </div>
        </div>
        {profile.bio?.trim() ? (
          <p className="mt-4 text-sm text-[#d4d4d8]">{profile.bio.trim()}</p>
        ) : null}
      </aside>

      <AdminButton loading={saving} onClick={() => void save()} className="px-6">
        {saving ? "Saving…" : "Save profile"}
      </AdminButton>
    </div>
  );
}
