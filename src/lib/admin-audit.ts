import { createAdminClient } from "@/lib/supabase/admin";

export async function logAdminAudit(input: {
  actorUserId: string;
  actorScopes: string[];
  action: string;
  targetType: string;
  targetId?: string | null;
  payload?: Record<string, unknown>;
}) {
  const admin = createAdminClient();
  await admin.from("admin_audit_logs").insert({
    actor_user_id: input.actorUserId,
    actor_scopes: input.actorScopes,
    action: input.action,
    target_type: input.targetType,
    target_id: input.targetId ?? null,
    payload: input.payload ?? {}
  });
}
