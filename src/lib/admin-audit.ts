import { createAdminClient } from "@/lib/supabase/admin";

export async function logAdminAudit(input: {
  actorUserId: string;
  actorScopes: string[];
  action: string;
  targetType: string;
  targetId?: string | null;
  targetUserId?: string | null;
  payload?: Record<string, unknown>;
  details?: Record<string, unknown>;
}) {
  const admin = createAdminClient();
  const details = input.details ?? input.payload ?? {};
  await admin.from("admin_audit_logs").insert({
    actor_user_id: input.actorUserId,
    actor_scopes: input.actorScopes,
    action: input.action,
    target_type: input.targetType,
    target_id: input.targetId ?? null,
    target_user_id: input.targetUserId ?? null,
    payload: input.payload ?? details,
    details
  });
}
