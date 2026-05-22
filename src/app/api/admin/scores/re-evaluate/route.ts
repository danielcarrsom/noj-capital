import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/auth";
import { logAdminAudit } from "@/lib/admin-audit";

const schema = z.object({ package_id: z.string().uuid() });

export async function POST(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const auth = gate.auth;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const gen = await fetch(`${origin}/api/ai/noj-score`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: request.headers.get("cookie") ?? ""
    },
    body: JSON.stringify({ package_id: parsed.data.package_id })
  });

  const json = await gen.json().catch(() => ({}));
  if (!gen.ok) {
    return NextResponse.json({ error: (json as { error?: string }).error ?? "Re-evaluate failed" }, { status: gen.status });
  }

  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "noj_score_re_evaluate",
    targetType: "package",
    targetId: parsed.data.package_id,
    details: { result: json }
  });

  return NextResponse.json({ data: json });
}
