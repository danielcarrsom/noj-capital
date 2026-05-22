"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import {
  AdminButton,
  AdminCard,
  AdminError,
  AdminSkeleton,
  ConfirmDialog,
  useAdminToast
} from "@/components/admin/ui";
import { formatDate } from "@/lib/admin/format";

type UserRow = {
  id: string;
  email: string;
  role: string;
  plan_tier: string | null;
  suspended: boolean;
  created_at: string;
  founder: { full_name?: string; company_name?: string } | null;
  investor: { full_name?: string; firm_name?: string } | null;
};

export function AdminUsersView() {
  const { toast } = useAdminToast();
  const [rows, setRows] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [selected, setSelected] = useState<UserRow | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (roleFilter) params.set("role", roleFilter);
    try {
      const res = await fetch(`/api/admin/users?${params}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed");
      setRows(json.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, [q, roleFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function patchUser(patch: Record<string, unknown>) {
    if (!selected) return;
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: selected.id, ...patch })
    });
    const json = await res.json();
    if (!res.ok) {
      toast("error", json.error ?? "Update failed");
      return;
    }
    toast("success", "User updated");
    setSelected(null);
    void load();
  }

  async function deleteUser() {
    if (!selected) return;
    const res = await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: selected.id })
    });
    const json = await res.json();
    if (!res.ok) {
      toast("error", json.error ?? "Delete failed");
      return;
    }
    toast("success", "User deleted");
    setSelected(null);
    setConfirmDelete(false);
    void load();
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#fafafa]">User Management</h1>
          <p className="mt-1 text-sm text-[#a1a1aa]">Search, filter, and manage accounts</p>
        </div>
        <button
          type="button"
          onClick={() => window.open("/api/admin/users/export", "_blank")}
          className="inline-flex items-center gap-2 text-sm text-[#a1a1aa] hover:text-white"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </header>

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717a]" />
          <input
            className="w-full rounded-full border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] py-2 pl-10 pr-4 text-sm text-white"
            placeholder="Search email, name, company…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          className="rounded-full border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] px-4 py-2 text-sm text-white"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All roles</option>
          <option value="founder">Founder</option>
          <option value="investor">Investor</option>
          <option value="admin">Admin</option>
        </select>
        <AdminButton variant="ghost" onClick={() => void load()}>
          Refresh
        </AdminButton>
      </div>

      {loading ? (
        <AdminSkeleton rows={10} />
      ) : error ? (
        <AdminError message={error} onRetry={() => void load()} />
      ) : (
        <AdminCard>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[rgba(244,244,246,0.08)] text-[11px] uppercase tracking-wider text-[#71717a]">
                  <th className="pb-3 pr-4">User</th>
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 pr-4">Plan</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    className="cursor-pointer border-b border-[rgba(244,244,246,0.04)] hover:bg-white/5"
                    onClick={() => setSelected(r)}
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[#fafafa]">
                        {r.founder?.full_name || r.investor?.full_name || r.email}
                      </p>
                      <p className="text-xs text-[#71717a]">{r.email}</p>
                    </td>
                    <td className="py-3 pr-4 capitalize">{r.role}</td>
                    <td className="py-3 pr-4">{r.plan_tier ?? "—"}</td>
                    <td className="py-3 pr-4">{r.suspended ? "Suspended" : "Active"}</td>
                    <td className="py-3 text-[#a1a1aa]">{formatDate(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}

      {selected ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[rgba(244,244,246,0.1)] bg-[#0f0f11] p-6">
            <h3 className="text-lg font-semibold text-white">{selected.email}</h3>
            <p className="mt-1 text-xs text-[#71717a]">{selected.id}</p>
            <div className="mt-4 space-y-3">
              <label className="block text-xs text-[#71717a]">Role</label>
              <select
                className="w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] px-3 py-2 text-sm text-white"
                defaultValue={selected.role}
                onChange={(e) => void patchUser({ role: e.target.value })}
              >
                <option value="founder">founder</option>
                <option value="investor">investor</option>
                <option value="admin">admin</option>
              </select>
              <label className="block text-xs text-[#71717a]">Plan tier</label>
              <select
                className="w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] px-3 py-2 text-sm text-white"
                defaultValue={selected.plan_tier ?? ""}
                onChange={(e) => void patchUser({ plan_tier: e.target.value })}
              >
                <option value="free_founder">free_founder</option>
                <option value="verified_founder">verified_founder</option>
                <option value="free_investor">free_investor</option>
                <option value="investor_pro">investor_pro</option>
                <option value="institutional">institutional</option>
              </select>
              <div className="flex flex-wrap gap-2 pt-2">
                <AdminButton
                  variant="ghost"
                  onClick={() => void patchUser({ suspended: !selected.suspended })}
                >
                  {selected.suspended ? "Unsuspend" : "Suspend"}
                </AdminButton>
                <AdminButton variant="danger" onClick={() => setConfirmDelete(true)}>
                  Delete user
                </AdminButton>
                <AdminButton variant="ghost" onClick={() => setSelected(null)}>
                  Close
                </AdminButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete user?"
        body="This permanently removes the auth user and cannot be undone."
        confirmLabel="Delete"
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => void deleteUser()}
      />
    </div>
  );
}
