import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe-server";
import type { PlanTier } from "@/lib/types";

function normalizeCheckoutPlanTier(raw: string | undefined | null): PlanTier | null {
  if (raw === "verified_founder" || raw === "investor_pro") return raw;
  return null;
}

async function downgradeAfterSubscriptionEnd(userId: string): Promise<void> {
  const supabase = createAdminClient();
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  const next: PlanTier = profile?.role === "investor" ? "free_investor" : "free_founder";
  await supabase.from("profiles").update({ plan_tier: next, updated_at: new Date().toISOString() }).eq("id", userId);
}

export async function handleStripeWebhook(request: Request): Promise<Response> {
  if (!process.env.STRIPE_SECRET_KEY?.trim()) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 });
  }

  const stripe = getStripe();

  const signature = request.headers.get("stripe-signature");
  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing webhook configuration." }, { status: 400 });
  }

  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const supabase = createAdminClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === "paid" || session.status === "complete") {
      const userId = session.metadata?.user_id;
      const planTier = normalizeCheckoutPlanTier(session.metadata?.plan_tier);
      if (userId && planTier) {
        await supabase
          .from("profiles")
          .update({ plan_tier: planTier, updated_at: new Date().toISOString() })
          .eq("id", userId);

        await supabase
          .from("payments")
          .update({
            status: "completed",
            stripe_subscription_id:
              typeof session.subscription === "string" ? session.subscription : null,
            stripe_payment_intent_id:
              typeof session.payment_intent === "string" ? session.payment_intent : null,
            updated_at: new Date().toISOString()
          })
          .eq("stripe_checkout_session_id", session.id);
      }
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as Stripe.Subscription;
    const userId = subscription.metadata?.user_id;
    if (userId) {
      await downgradeAfterSubscriptionEnd(userId);
    } else {
      const customerId =
        typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id ?? null;
      if (customerId) {
        const { data: payment } = await supabase
          .from("payments")
          .select("user_id")
          .eq("stripe_customer_id", customerId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (payment?.user_id) {
          await downgradeAfterSubscriptionEnd(payment.user_id as string);
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
