"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import { adminFetch } from "@/hooks/use-admin-api";
import {
  AdminButton,
  AdminCard,
  AdminError,
  AdminSkeleton,
  ConfirmDialog,
  useAdminToast
} from "@/components/admin/ui";

type UserRow = {
  id: string;
  email: string;
  role: string;
  plan_tier: string;
  suspended: boolean;
  created_at: string;
  founder: { full_name?: string; company_name?: string } | null;
  investor: { full_name?: string; firm_name?: string } | null;
};

export function UsersPanel() {
  const { toast } = useAdminToast();
  const [rows, setRows] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [selected, setSelected] = useState<UserRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (roleFilter) params.set("role", roleFilter);
    const { data, error: err } = await adminFetch<UserRow[]>(`/api/admin/users?${params}`);
    if (err) setError(err);
    else setRows(data ?? []);
    setLoading(false);
  }, [q, roleFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function patchUser(userId: string, patch: Record<string, unknown>) {
    const { error: err } = await adminFetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, ...patch })
    });
    if (err) toast("error", err);
    else {
      toast("success", "User updated");
      await load();
    }
  }

  async function deleteUser() {
    if (!deleteTarget) return;
    const { error: err } = await adminFetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: deleteTarget.id })
    });
    if (err) toast("error", err);
    else {
      toast("success", "User deleted");
      setDeleteTarget(null);
      setSelected(null);
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#fafafa]">User Management</h1>
          <p className="text-sm text-[#a1a1aa]">Search, moderate roles, suspend, or remove accounts</p>
        </div>
        <button type="button" onClick={() => window.open("/api/admin/users/export", "_blank")} className="inline-flex items-center gap-2 text-sm text-[#a1a1aa] hover:text-white">
          <Download className="h-4 w-4" /> CSV export
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#71717a]" />
          <input
            className="w-full rounded-full border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] py-2 pl-9 pr-4 text-sm text-white"
            placeholder="Search name, email, company…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void load()}
          />
        </div>
        <select
          className="rounded-full border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] px-3 py-2 text-sm text-white"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All roles</option>
          <option value="founder">Founder</option>
          <option value="investor">Investor</option>
          <option value="admin">Admin</option>
        </select>
        <AdminButton onClick={() => void load()}>Search</AdminButton>
      </div>

      {loading ? <AdminSkeleton rows={6} /> : null}
      {error ? <AdminError message={error} onRetry={load} /> : null}

      <AdminCard>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(244,244,246,0.08)] text-[11px] uppercase tracking-wider text-[#71717a]">
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Plan</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id} className="border-b border-[rgba(244,244,246,0.04)]">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-[#fafafa]">
                      {u.founder?.full_name || u.investor?.full_name || u.email}
                    </p>
                    <p className="text-xs text-[#71717a]">{u.email}</p>
                  </td>
                  <td className="py-3 pr-4 text-[#d4d4d8]">{u.role}</td>
                  <td className="py-3 pr-4 text-[#d4d4d8]">{u.plan_tier}</td>
                  <td className="py-3 pr-4">{u.suspended ? <span className="text-red-400">Suspended</span> : "Active"}</td>
                  <td className="py-3">
                    <AdminButton variant="ghost" onClick={() => setSelected(u)}>
                      View
                    </AdminButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {selected ? (
        <AdminCard title="User detail">
          <div className="grid gap-3 text-sm md:grid-cols-2">
            <label className="block">
              <span className="text-[#71717a]">Role</span>
              <select
                className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-white"
                defaultValue={selected.role}
                onChange={(e) => void patchUser(selected.id, { role: e.target.value })}
              >
                <option value="founder">founder</option>
                <option value="investor">investor</option>
                <option value="admin">admin</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[#71717a]">Plan</span>
              <select
                className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-white"
                defaultValue={selected.plan_tier}
                onChange={(e) => void patchUser(selected.id, { plan_tier: e.target.value })}
              >
                <option value="free_founder">free_founder</option>
                <option value="verified_founder">verified_founder</option>
                <option value="free_investor">free_investor</option>
                <option value="investor_pro">investor_pro</option>
                <option value="institutional">institutional</option>
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <AdminButton
              variant="ghost"
              onClick={() => void patchUser(selected.id, { suspended: !selected.suspended })}
            >
              {selected.suspended ? "Unsuspend" : "Suspend"}
            </AdminButton>
            <AdminButton variant="danger" onClick={() => setDeleteTarget(selected)}>
              Delete via Auth
            </AdminButton>
            <AdminButton variant="ghost" onClick={() => setSelected(null)}>
              Close
            </AdminButton>
          </div>
        </AdminCard>
      ) : null}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete user"
        body={`Permanently delete ${deleteTarget?.email}? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void deleteUser()}
      />
    </div>
  );
}
