/**
 * Auth routes accept browser form POSTs and JSON bodies (tests, fetch).
 */
export async function parseJsonOrForm(request: Request): Promise<Record<string, string>> {
  const ct = request.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) {
    const body = (await request.json()) as Record<string, unknown>;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(body)) {
      if (v == null) continue;
      out[k] = typeof v === "string" ? v : String(v);
    }
    return out;
  }

  const fd = await request.formData();
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) {
    out[k] = typeof v === "string" ? v : v instanceof File ? v.name : String(v);
  }
  return out;
}
