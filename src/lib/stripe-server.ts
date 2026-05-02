import Stripe from "stripe";

let stripeSingleton: Stripe | null = null;

/** Lazy Stripe client so `next build` does not fail when STRIPE_SECRET_KEY is unset (e.g. Vercel preview). */
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }
  stripeSingleton ??= new Stripe(key);
  return stripeSingleton;
}
