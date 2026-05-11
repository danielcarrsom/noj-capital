import type { User } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getStripe } from "@/lib/stripe-server";
import { siteBase } from "@/lib/site-base";

export type PaidCheckoutPlan = "verified_founder" | "investor_pro";

export function isPaidCheckoutPlan(plan: string | undefined | null): plan is PaidCheckoutPlan {
  return plan === "verified_founder" || plan === "investor_pro";
}

const PLAN_CONFIG: Record<
  PaidCheckoutPlan,
  { role: "founder" | "investor"; plan_tier: "free_founder" | "free_investor"; amount: number; name: string }
> = {
  verified_founder: { role: "founder", plan_tier: "free_founder", amount: 3900, name: "Verified Founder" },
  investor_pro: { role: "investor", plan_tier: "free_investor", amount: 9900, name: "Investor Pro" }
};

/** Stripe Checkout line items — plain shapes so we never import runtime from `stripe` here. */
type CheckoutLineItem =
  | { price: string; quantity: number }
  | {
      quantity: number;
      price_data: {
        currency: "usd";
        unit_amount: number;
        recurring: { interval: "month" };
        product_data: { name: string };
      };
    };

function buildLineItems(plan: PaidCheckoutPlan): CheckoutLineItem[] {
  const founderPrice = process.env.STRIPE_PRICE_VERIFIED_FOUNDER?.trim();
  const investorPrice = process.env.STRIPE_PRICE_INVESTOR_PRO?.trim();
  const cfg = PLAN_CONFIG[plan];
  if (plan === "verified_founder" && founderPrice) {
    return [{ price: founderPrice, quantity: 1 }];
  }
  if (plan === "investor_pro" && investorPrice) {
    return [{ price: investorPrice, quantity: 1 }];
  }
  return [
    {
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: cfg.amount,
        recurring: { interval: "month" },
        product_data: { name: `NOJ Capital — ${cfg.name}` }
      }
    }
  ];
}

export type PaidCheckoutResult =
  | { ok: true; checkoutUrl: string }
  | { ok: false; phase: "profile"; message: string }
  | { ok: false; phase: "stripe"; message: string; next: string };

/**
 * Sets profile role + side table, then creates a Stripe subscription Checkout session.
 */
export async function completeRoleAndStripeCheckout(
  supabase: SupabaseClient,
  user: User,
  plan: PaidCheckoutPlan
): Promise<PaidCheckoutResult> {
  if (!user?.id) {
    return { ok: false, phase: "profile", message: "Missing signed-in user." };
  }

  const cfg = PLAN_CONFIG[plan];
  if (!cfg) {
    return { ok: false, phase: "profile", message: "Invalid checkout plan." };
  }

  const { role, plan_tier } = cfg;

  const { error } = await supabase.from("profiles").upsert(
    { id: user.id, role, plan_tier, updated_at: new Date().toISOString() },
    { onConflict: "id" }
  );
  if (error) {
    return { ok: false, phase: "profile", message: error.message };
  }

  if (role === "founder") {
    await supabase.from("founder_profiles").upsert({ user_id: user.id }, { onConflict: "user_id" });
  } else {
    await supabase.from("investor_profiles").upsert({ user_id: user.id }, { onConflict: "user_id" });
  }

  const next = role === "founder" ? "/portal/founder" : "/portal/investor";

  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret) {
    return {
      ok: false,
      phase: "stripe",
      message: "Payments are not configured (missing STRIPE_SECRET_KEY). Add it to .env.local.",
      next
    };
  }

  try {
    const stripe = getStripe();
    const base = siteBase()?.trim();
    if (!base) {
      return {
        ok: false,
        phase: "stripe",
        message: "Missing NEXT_PUBLIC_SITE_URL (or VERCEL_URL) for Stripe return URLs.",
        next
      };
    }

    const successPath =
      role === "founder" ? "/portal/founder?checkout=success" : "/portal/investor?checkout=success";

    const lineItems = buildLineItems(plan);
    if (!lineItems.length) {
      return { ok: false, phase: "stripe", message: "No Stripe line items could be built for this plan.", next };
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: lineItems,
      success_url: `${base}${successPath}`,
      cancel_url: `${base}/pricing`,
      customer_email: user.email ?? undefined,
      metadata: {
        user_id: user.id,
        plan_tier: plan,
        app_role: role
      },
      subscription_data: {
        metadata: {
          user_id: user.id,
          plan_tier: plan,
          app_role: role
        }
      }
    });

    const checkoutUrl = session?.url;
    if (!checkoutUrl || typeof checkoutUrl !== "string") {
      // eslint-disable-next-line no-console
      console.error("[auth-paid-checkout] Stripe returned no checkout URL", { plan });
      return {
        ok: false,
        phase: "stripe",
        message: "Stripe did not return a checkout URL.",
        next
      };
    }

    // eslint-disable-next-line no-console
    console.log("[auth-paid-checkout] Stripe session created", { plan, checkoutUrlPrefix: checkoutUrl.slice(0, 40) });
    return { ok: true, checkoutUrl };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Stripe checkout failed.";
    // eslint-disable-next-line no-console
    console.error("[auth-paid-checkout] Stripe error", e);
    return { ok: false, phase: "stripe", message, next };
  }
}
