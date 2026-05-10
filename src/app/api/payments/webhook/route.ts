import { handleStripeWebhook } from "@/lib/stripe-webhook";

/** @deprecated Prefer `/api/webhooks/stripe` for new Stripe Dashboard endpoints. */
export async function POST(request: Request) {
  return handleStripeWebhook(request);
}
