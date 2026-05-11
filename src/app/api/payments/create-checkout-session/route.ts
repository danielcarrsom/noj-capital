import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { requireUser } from "@/lib/founder";
import { getStripe } from "@/lib/stripe-server";
import { coercePlanTier, tierMeetsMinimum } from "@/lib/plans";
import { siteBase } from "@/lib/site-base";
import type { PlanTier, SubscriptionCheckoutPlan, UserRole } from "@/lib/types";

function lineItems(plan: SubscriptionCheckoutPlan): Stripe.Checkout.SessionCreateParams.LineItem[] {
  const founderPrice = process.env.STRIPE_PRICE_VERIFIED_FOUNDER?.trim();
  const investorPrice = process.env.STRIPE_PRICE_INVESTOR_PRO?.trim();

  if (plan === "verified_founder") {
    if (founderPrice) return [{ price: founderPrice, quantity: 1 }];
    return [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: 3900,
          recurring: { interval: "month" },
          product_data: {
            name: "NOJ Capital — Verified Founder",
            description: "$39/month — verification, NOJ Score, marketplace visibility."
          }
        }
      }
    ];
  }

  if (investorPrice) return [{ price: investorPrice, quantity: 1 }];
  return [
    {
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: 9900,
        recurring: { interval: "month" },
        product_data: {
          name: "NOJ Capital — Investor Pro",
          description: "$99/month — advanced tools, messaging, analytics."
        }
      }
    }
  ];
}

function amountCents(plan: SubscriptionCheckoutPlan): number {
  return plan === "verified_founder" ? 3900 : 9900;
}

function successPath(plan: SubscriptionCheckoutPlan): string {
  return plan === "verified_founder" ? "/portal/founder?checkout=success" : "/portal/investor/deals?checkout=success";
}

export async function POST(request: Request) {
  if (!process.env.STRIPE_SECRET_KEY?.trim()) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 });
  }

  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await auth.supabase.from("profiles").select("role,plan_tier").eq("id", auth.user.id).single();
  if (!profile?.role) {
    return NextResponse.json({ error: "Choose Founder or Investor before subscribing." }, { status: 400 });
  }

  const role = profile.role as UserRole;
  const body = await request.json().catch(() => ({}));
  const plan = body.plan as SubscriptionCheckoutPlan | undefined;
  if (plan !== "verified_founder" && plan !== "investor_pro") {
    return NextResponse.json({ error: "Invalid plan selected." }, { status: 400 });
  }

  // If the user's role doesn't match the plan, redirect them to their dashboard
  // where they can upgrade from the correct account type.
  const expectedRole = plan === "verified_founder" ? "founder" : "investor";
  if (role !== expectedRole) {
    const dashPath = role === "founder" ? "/portal/founder/package" : "/portal/investor";
    return NextResponse.json({ redirectUrl: dashPath }, { status: 200 });
  }

  const current = coercePlanTier(profile.plan_tier as string, role);
  const target: PlanTier = plan === "verified_founder" ? "verified_founder" : "investor_pro";
  if (current && tierMeetsMinimum(role, current, target)) {
    // Already on this plan — send them to their dashboard
    const dashPath = role === "founder" ? "/portal/founder/package" : "/portal/investor";
    return NextResponse.json({ redirectUrl: dashPath }, { status: 200 });
  }

  const stripe = getStripe();

  const { data: existingPayment } = await auth.supabase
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
  const planTier: PlanTier = plan === "verified_founder" ? "verified_founder" : "investor_pro";

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    customer: customerId,
    metadata: {
      user_id: auth.user.id,
      plan_tier: planTier,
      app_role: role
    },
    line_items: lineItems(plan),
    success_url: `${base}${successPath(plan)}`,
    cancel_url: `${base}/pricing`,
    subscription_data: {
      metadata: {
        user_id: auth.user.id,
        plan_tier: planTier,
        app_role: role
      }
    }
  };

  const session = await stripe.checkout.sessions.create(sessionParams);

  await auth.supabase.from("payments").insert({
    user_id: auth.user.id,
    stripe_customer_id: customerId,
    stripe_checkout_session_id: session.id,
    plan_tier: planTier,
    amount_cents: amountCents(plan),
    currency: "usd",
    status: "pending"
  });

  return NextResponse.json({ checkoutUrl: session.url });
}
