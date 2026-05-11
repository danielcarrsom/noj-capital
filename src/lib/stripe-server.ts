/**
 * Stripe Node SDK — load via `require` so Next.js does not bundle/transform the CJS factory
 * (avoids runtime errors like `originalFactory.call` on `undefined`).
 */
/* eslint-disable @typescript-eslint/no-require-imports */

import type Stripe from "stripe";

let stripeSingleton: Stripe | null = null;

export function getStripe(): Stripe {
  if (stripeSingleton) {
    return stripeSingleton;
  }

  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }

  // `stripe` CJS build sets `module.exports` to the constructor (see cjs/stripe.cjs.node.js).
  const StripeCtor = require("stripe") as new (secret: string, opts?: Stripe.StripeConfig) => Stripe;
  if (typeof StripeCtor !== "function") {
    throw new Error("Stripe SDK failed to load: constructor is not a function.");
  }

  stripeSingleton = new StripeCtor(key);
  return stripeSingleton;
}
