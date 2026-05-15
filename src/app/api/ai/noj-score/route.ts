import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminScopes } from "@/lib/founder";
import { NOJ_SCORE_CATEGORY_KEYS, type NojCategorySlice } from "@/lib/noj-ai-schema";
import { logAdminAudit } from "@/lib/admin-audit";

const MODEL = "claude-sonnet-4-20250514";

const bodySchema = z.object({
  package_id: z.string().uuid()
});

function stripMarkdownCodeFence(text: string): string {
  const t = text.trim();
  if (t.startsWith("```")) {
    return t
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
  }
  return t;
}

export async function POST(request: Request) {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY is not configured." }, { status: 503 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "package_id UUID required." }, { status: 400 });
  const { package_id } = parsed.data;

  const { data: pkg, error: pkgErr } = await auth.admin
    .from("packages")
    .select("id,founder_id,status,summary,readiness_score,issues,warnings")
    .eq("id", package_id)
    .maybeSingle();

  if (pkgErr || !pkg) return NextResponse.json({ error: "Package not found." }, { status: 404 });

  const [{ data: profile }, { data: docs }] = await Promise.all([
    auth.admin.from("founder_profiles").select("*").eq("user_id", pkg.founder_id).maybeSingle(),
    auth.admin.from("package_documents").select("*").eq("package_id", package_id)
  ]);

  const contextPayload = {
    package: pkg,
    founder_profile: profile ?? null,
    documents: docs ?? [],
    generated_at: new Date().toISOString()
  };

  const categoriesList = NOJ_SCORE_CATEGORY_KEYS.join(", ");

  const prompt = `You are NOJ Capital's diligence assistant. Analyze the structured founder/package context JSON below and emit ONLY valid JSON — no prose, no markdown fences.

Respond with exactly this JSON shape:
{
  "total_score": <integer 0-100 inclusive>,
  "category_scores": {
    "${NOJ_SCORE_CATEGORY_KEYS[0]}": { "score": <0-100>, "summary": "<one sentence>" },
    ...one entry each for ALL keys: ${categoriesList}
  },
  "breakdown": {
    "headline": "<short headline>",
    "bullets": ["<insight>", "<insight>", "<insight>"]
  }
}

Rules:
- Scores reflect institutional readiness, not optimism.
- If data is missing, lower scores and explain in that category summary.
- total_score must be a plausible aggregate of categories.

Context JSON:
${JSON.stringify(contextPayload, null, 2)}`;

  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4096,
      temperature: 0.2,
      messages: [{ role: "user", content: prompt }]
    })
  });

  if (!resp.ok) {
    const errTxt = await resp.text();
    return NextResponse.json({ error: "Anthropic request failed.", detail: errTxt.slice(0, 500) }, { status: 502 });
  }

  const anthropicJson = await resp.json();
  const textBlock =
    anthropicJson?.content?.find((c: { type?: string }) => c.type === "text")?.text ?? "";
  let parsedAi: Record<string, unknown>;
  try {
    parsedAi = JSON.parse(stripMarkdownCodeFence(String(textBlock))) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Model response was not valid JSON." }, { status: 502 });
  }

  const total = Number(parsedAi.total_score);
  if (!Number.isFinite(total) || total < 0 || total > 100) {
    return NextResponse.json({ error: "Model returned invalid total_score." }, { status: 502 });
  }

  const rawCats =
    parsedAi.category_scores &&
    typeof parsedAi.category_scores === "object" &&
    parsedAi.category_scores !== null
      ? (parsedAi.category_scores as Record<string, { score?: unknown; summary?: unknown }>)
      : {};

  const category_scores: Record<string, NojCategorySlice> = {};
  for (const k of NOJ_SCORE_CATEGORY_KEYS) {
    const slice = rawCats[k];
    const s = slice && typeof slice === "object" ? Number(slice.score) : NaN;
    category_scores[k] = {
      score: Number.isFinite(s) ? Math.min(100, Math.max(0, Math.round(s))) : 0,
      summary: slice && typeof slice.summary === "string" ? slice.summary : "Insufficient model output."
    };
  }

  const breakdownObj =
    parsedAi.breakdown && typeof parsedAi.breakdown === "object" ? parsedAi.breakdown : {};

  const { data: inserted, error: insErr } = await auth.admin
    .from("noj_scores")
    .insert({
      package_id,
      founder_id: pkg.founder_id,
      total_score: Math.round(total),
      breakdown: breakdownObj ?? {},
      category_scores,
      model: MODEL,
      raw_response: parsedAi as unknown as Record<string, unknown>,
      created_by: auth.user.id
    })
    .select("id")
    .single();

  if (insErr || !inserted) {
    return NextResponse.json({ error: insErr?.message ?? "Failed to persist NOJ score." }, { status: 500 });
  }

  const { error: updErr } = await auth.admin
    .from("packages")
    .update({
      readiness_score: Math.round(total),
      updated_at: new Date().toISOString()
    })
    .eq("id", package_id);

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  await auth.admin.from("package_interactions").insert({
    package_id,
    founder_id: pkg.founder_id,
    interaction_type: "noj_ai_score_generated",
    note: `NOJ Score ${Math.round(total)} generated via ${MODEL}`,
    metadata: { noj_score_id: inserted.id }
  });

  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "noj_score_generated",
    targetType: "package",
    targetId: package_id,
    payload: { score: Math.round(total), noj_score_id: inserted.id }
  });

  return NextResponse.json({ ok: true, data: { noj_score_id: inserted.id, total_score: Math.round(total) } });
}
