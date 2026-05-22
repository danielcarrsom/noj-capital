"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/hooks/use-admin-api";
import { AdminButton, AdminCard, AdminError, AdminSkeleton, useAdminToast } from "@/components/admin/ui";

type Resource = {
  id: string;
  title: string;
  category: string;
  published: boolean;
  difficulty?: string;
};

export function ContentPanel() {
  const { toast } = useAdminToast();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await adminFetch<Resource[]>("/api/admin/finprep/resources");
    if (err) setError(err);
    else {
      const list = data ?? [];
      setResources(list);
      setCategories([...new Set(list.map((r) => r.category))].sort());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function seedIfEmpty() {
    const { error: err } = await adminFetch("/api/admin/content/seed", { method: "POST" });
    if (err) toast("error", err);
    else {
      toast("success", "Seed complete");
      await load();
    }
  }

  async function onCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      category: String(fd.get("category") ?? ""),
      title: String(fd.get("title") ?? ""),
      description: String(fd.get("description") ?? ""),
      content_link: String(fd.get("content_link") ?? ""),
      difficulty: String(fd.get("difficulty") ?? "beginner"),
      resource_type: "article",
      tags: String(fd.get("tags") ?? "")
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
      published: true
    };
    const { error: err } = await adminFetch("/api/admin/finprep/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (err) toast("error", err);
    else {
      toast("success", "Resource created");
      e.currentTarget.reset();
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">Content Management</h1>
        {resources.length === 0 ? (
          <AdminButton variant="ghost" onClick={() => void seedIfEmpty()}>
            Seed FINPREP
          </AdminButton>
        ) : null}
      </div>
      {loading ? <AdminSkeleton rows={4} /> : null}
      {error ? <AdminError message={error} onRetry={load} /> : null}
      <AdminCard title="Categories">
        <p className="text-sm text-[#a1a1aa]">{categories.join(", ") || "No categories yet"}</p>
      </AdminCard>
      <form onSubmit={onCreate} className="grid gap-3 rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-5 md:grid-cols-2">
        <h2 className="md:col-span-2 text-base font-semibold text-white">New FINPREP resource</h2>
        <input name="category" placeholder="Category" required className="rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-sm text-white" />
        <input name="title" placeholder="Title" required className="rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-sm text-white" />
        <input name="content_link" placeholder="URL" required className="md:col-span-2 rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-sm text-white" />
        <textarea name="description" placeholder="Description" className="md:col-span-2 rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-sm text-white" />
        <input name="tags" placeholder="tags, comma-separated" className="rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-sm text-white" />
        <AdminButton type="submit">Create</AdminButton>
      </form>
      <AdminCard title={`Resources (${resources.length})`}>
        <ul className="space-y-2 text-sm">
          {resources.map((r) => (
            <li key={r.id} className="flex justify-between border-b border-[rgba(244,244,246,0.06)] py-2">
              <span className="text-[#fafafa]">{r.title}</span>
              <span className="text-[#71717a]">
                {r.category} · {r.published ? "published" : "draft"}
              </span>
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}
