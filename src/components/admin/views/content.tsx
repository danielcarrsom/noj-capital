"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminButton,
  AdminCard,
  AdminError,
  AdminSkeleton,
  useAdminToast
} from "@/components/admin/ui";

type Resource = {
  id: string;
  title: string;
  category: string;
  published: boolean;
  content_link: string;
};

const SEED = [
  {
    category: "Fundraising",
    title: "NOJ FINPREP: Investor-ready narrative",
    description: "Build a crisp story for institutional reviewers.",
    content_link: "https://noj.capital/finprep",
    difficulty: "beginner",
    tags: ["narrative"],
    resource_type: "article" as const,
    published: true
  }
];

export function AdminContentView() {
  const { toast } = useAdminToast();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState("Fundraising");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/finprep/resources");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed");
      setResources(json.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function seed() {
    for (const item of SEED) {
      await fetch("/api/admin/finprep/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
      });
    }
    toast("success", "Seed resources created");
    void load();
  }

  async function togglePublished(r: Resource) {
    await fetch("/api/admin/finprep/resources", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: r.id,
        category: r.category,
        title: r.title,
        content_link: r.content_link,
        published: !r.published
      })
    });
    void load();
  }

  const categories = [...new Set(resources.map((r) => r.category))];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#fafafa]">Content Management</h1>
          <p className="mt-1 text-sm text-[#a1a1aa]">FINPREP resources and categories</p>
        </div>
        {resources.length === 0 ? (
          <AdminButton onClick={() => void seed()}>Seed defaults</AdminButton>
        ) : null}
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={`rounded-full px-3 py-1 text-xs ${!category ? "bg-white text-black" : "border border-[rgba(244,244,246,0.15)] text-[#a1a1aa]"}`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`rounded-full px-3 py-1 text-xs ${category === c ? "bg-white text-black" : "border border-[rgba(244,244,246,0.15)] text-[#a1a1aa]"}`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <AdminSkeleton rows={6} />
      ) : error ? (
        <AdminError message={error} onRetry={() => void load()} />
      ) : (
        <AdminCard>
          <ul className="space-y-2">
            {resources
              .filter((r) => !category || r.category === category)
              .map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#0a0a0a] px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-white">{r.title}</p>
                    <p className="text-xs text-[#71717a]">{r.category}</p>
                  </div>
                  <AdminButton variant="ghost" onClick={() => void togglePublished(r)}>
                    {r.published ? "Unpublish" : "Publish"}
                  </AdminButton>
                </li>
              ))}
          </ul>
        </AdminCard>
      )}
    </div>
  );
}
