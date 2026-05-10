import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { requireUser } from "@/lib/founder";
import { createClient } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe-server";

type PlanKey = "investor_ready" | "growth";

function siteBase(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

function lineItems(plan: PlanKey): Stripe.Checkout.SessionCreateParams.LineItem[] {
  const investorReadyPriceId = process.env.STRIPE_PRICE_INVESTOR_READY?.trim();
  const growthActivationPriceId = process.env.STRIPE_PRICE_GROWTH_ACTIVATION?.trim();
  const growthMonthlyPriceId = process.env.STRIPE_PRICE_GROWTH_MONTHLY?.trim();

  if (plan === "investor_ready") {
    if (investorReadyPriceId) {
      return [{ price: investorReadyPriceId, quantity: 1 }];
    }
    return [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: 20000,
          product_data: {
            name: "Investor-Ready Package",
            description: "$200 one-time Investor-Ready unlock."
          }
        }
      }
    ];
  }

  if (growthActivationPriceId && growthMonthlyPriceId) {
    return [
      { price: growthActivationPriceId, quantity: 1 },
      { price: growthMonthlyPriceId, quantity: 1 }
    ];
  }

  return [
    {
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: 20000,
        product_data: {
          name: "Growth Subscription — activation",
          description: "One-time $200 activation (included with Growth)."
        }
      }
    },
    {
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: 3000,
        recurring: { interval: "month" },
        product_data: {
          name: "Growth Subscription — monthly",
          description: "$30/month after activation."
        }
      }
    }
  ];
}

function checkoutMode(plan: PlanKey): Stripe.Checkout.SessionCreateParams.Mode {
  return plan === "investor_ready" ? "payment" : "subscription";
}

function amountCentsForRow(plan: PlanKey): number {
  return plan === "investor_ready" ? 20000 : 23000;
}

export async function POST(request: Request) {
  if (!process.env.STRIPE_SECRET_KEY?.trim()) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 });
  }

  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const stripe = getStripe();

  const body = await request.json().catch(() => ({}));
  const plan = body.plan as PlanKey | undefined;
  if (plan !== "investor_ready" && plan !== "growth") {
    return NextResponse.json({ error: "Invalid plan selected." }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: existingPayment } = await supabase
    .from("payments")
    .select("stripe_customer_id")
    .eq("user_id", auth.user.id)
    .not("stripe_customer_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let customerId = existingPayment?.stripe_customer_id ?? null;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: auth.user.email ?? undefined,
      metadata: { user_id: auth.user.id }
    });
    customerId = customer.id;
  }

  const base = siteBase();

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: checkoutMode(plan),
    customer: customerId,
    metadata: { user_id: auth.user.id, plan_tier: plan },
    line_items: lineItems(plan),
    success_url: `${base}/portal/founder`,
    cancel_url: `${base}/pricing`
  };

  if (plan === "growth") {
    sessionParams.subscription_data = {
      metadata: { user_id: auth.user.id, plan_tier: plan }
    };
  }

  const session = await stripe.checkout.sessions.create(sessionParams);

  await supabase.from("payments").insert({
    user_id: auth.user.id,
    stripe_customer_id: customerId,
    stripe_checkout_session_id: session.id,
    plan_tier: plan,
    amount_cents: amountCentsForRow(plan),
    currency: "usd",
    status: "pending"
  });

  return NextResponse.json({ checkoutUrl: session.url });
}
