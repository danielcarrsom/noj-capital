import { NextResponse } from "next/server";
import { requireUser } from "@/lib/founder";
import { createClient } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe-server";

const priceMap: Record<string, { mode: "payment" | "subscription"; amount: number }> = {
  investor_ready: { mode: "payment", amount: 20000 },
  growth: { mode: "subscription", amount: 3000 }
};

export async function POST(request: Request) {
  if (!process.env.STRIPE_SECRET_KEY?.trim()) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 });
  }

  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const stripe = getStripe();

  const { plan } = await request.json();
  const selected = priceMap[plan];

  if (!selected) {
    return NextResponse.json({ error: "Invalid plan selected." }, { status: 400 });
  }

  const customer = await stripe.customers.create({
    email: auth.user.email,
    metadata: { user_id: auth.user.id }
  });

  const base = (() => {
    const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    if (configured) return configured.replace(/\/$/, "");
    const vercel = process.env.VERCEL_URL?.trim();
    if (vercel) return `https://${vercel.replace(/\/$/, "")}`;
    return "http://localhost:3000";
  })();

  const session = await stripe.checkout.sessions.create({
    mode: selected.mode,
    customer: customer.id,
    metadata: { user_id: auth.user.id, plan_tier: plan },
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: selected.amount,
          product_data: { name: `NOJ Capital ${plan}` },
          recurring: selected.mode === "subscription" ? { interval: "month" } : undefined
        },
        quantity: 1
      }
    ],
    success_url: `${base}/pricing?checkout=success`,
    cancel_url: `${base}/pricing?checkout=cancel`
  });

  const supabase = await createClient();
  await supabase.from("payments").insert({
    user_id: auth.user.id,
    stripe_customer_id: customer.id,
    stripe_checkout_session_id: session.id,
    plan_tier: plan,
    amount_cents: selected.amount,
    currency: "usd",
    status: "pending"
  });

  return NextResponse.json({ checkoutUrl: session.url });
}
