import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/founder";

const postSchema = z.object({
  resource_url: z.string().url().max(2000),
  title: z.string().min(1).max(500),
  category: z.string().min(1).max(100)
});

export async function GET() {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.supabase
    .from("user_bookmarks")
    .select("id, resource_url, title, category, created_at")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    if (/relation|does not exist/i.test(error.message)) {
      return NextResponse.json(
        {
          error:
            "Bookmarks table not found. Run supabase/phase13_finprep_bookmarks.sql in the Supabase SQL editor."
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bookmark." }, { status: 400 });
  }

  const row = {
    user_id: auth.user.id,
    resource_url: parsed.data.resource_url,
    title: parsed.data.title,
    category: parsed.data.category
  };

  const { data, error } = await auth.supabase
    .from("user_bookmarks")
    .upsert(row, { onConflict: "user_id,resource_url" })
    .select("id, resource_url, title, category, created_at")
    .single();

  if (error) {
    if (/relation|does not exist/i.test(error.message)) {
      return NextResponse.json(
        {
          error:
            "Bookmarks table not found. Run supabase/phase13_finprep_bookmarks.sql in the Supabase SQL editor."
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}

export async function DELETE(request: Request) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing bookmark id." }, { status: 400 });
  }

  const { error } = await auth.supabase.from("user_bookmarks").delete().eq("id", id).eq("user_id", auth.user.id);

  if (error) {
    if (/relation|does not exist/i.test(error.message)) {
      return NextResponse.json(
        {
          error:
            "Bookmarks table not found. Run supabase/phase13_finprep_bookmarks.sql in the Supabase SQL editor."
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
