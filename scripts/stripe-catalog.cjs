/**
 * Idempotently ensures Stripe Products + Prices for NOJ pricing.
 * Run from repo root with STRIPE_SECRET_KEY set (e.g. from .env.local):
 *
 *   STRIPE_SECRET_KEY=sk_test_... node scripts/stripe-catalog.cjs
 *
 * Copy the printed STRIPE_PRICE_* lines into .env.local and redeploy.
 */

const path = require("path");
const Stripe = require(path.join(__dirname, "..", "node_modules", "stripe"));

async function findProductByName(stripe, name) {
  let startingAfter;
  for (;;) {
    const page = await stripe.products.list({ active: true, limit: 100, starting_after: startingAfter });
    const hit = page.data.find((p) => p.name === name);
    if (hit) return hit;
    if (!page.has_more) return null;
    startingAfter = page.data[page.data.length - 1].id;
  }
}

async function findOneTimePrice(stripe, productId, unitAmount) {
  const prices = await stripe.prices.list({ product: productId, active: true, limit: 100 });
  return prices.data.find((p) => p.type === "one_time" && p.unit_amount === unitAmount) ?? null;
}

async function findMonthlyPrice(stripe, productId, unitAmount) {
  const prices = await stripe.prices.list({ product: productId, active: true, limit: 100 });
  return (
    prices.data.find(
      (p) =>
        p.type === "recurring" &&
        p.unit_amount === unitAmount &&
        p.recurring?.interval === "month"
    ) ?? null
  );
}

async function main() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    console.error("Set STRIPE_SECRET_KEY");
    process.exit(1);
  }

  const stripe = new Stripe(key);

  let invProduct = await findProductByName(stripe, "Investor-Ready Package");
  if (!invProduct) {
    invProduct = await stripe.products.create({
      name: "Investor-Ready Package",
      description: "$200 one-time Investor-Ready unlock."
    });
    console.log("Created product Investor-Ready Package:", invProduct.id);
  }

  let invPrice = await findOneTimePrice(stripe, invProduct.id, 20000);
  if (!invPrice) {
    invPrice = await stripe.prices.create({
      product: invProduct.id,
      currency: "usd",
      unit_amount: 20000
    });
    console.log("Created price Investor-Ready $200:", invPrice.id);
  }

  let growthProduct = await findProductByName(stripe, "Growth Subscription");
  if (!growthProduct) {
    growthProduct = await stripe.products.create({
      name: "Growth Subscription",
      description: "$200 activation plus $30/month."
    });
    console.log("Created product Growth Subscription:", growthProduct.id);
  }

  let growthActivation = await findOneTimePrice(stripe, growthProduct.id, 20000);
  if (!growthActivation) {
    growthActivation = await stripe.prices.create({
      product: growthProduct.id,
      currency: "usd",
      unit_amount: 20000
    });
    console.log("Created price Growth activation $200:", growthActivation.id);
  }

  let growthMonthly = await findMonthlyPrice(stripe, growthProduct.id, 3000);
  if (!growthMonthly) {
    growthMonthly = await stripe.prices.create({
      product: growthProduct.id,
      currency: "usd",
      unit_amount: 3000,
      recurring: { interval: "month" }
    });
    console.log("Created price Growth monthly $30:", growthMonthly.id);
  }

  console.log("\nAdd to .env.local:\n");
  console.log(`STRIPE_PRICE_INVESTOR_READY=${invPrice.id}`);
  console.log(`STRIPE_PRICE_GROWTH_ACTIVATION=${growthActivation.id}`);
  console.log(`STRIPE_PRICE_GROWTH_MONTHLY=${growthMonthly.id}`);
  console.log("\nStripe webhook URL (Dashboard → Developers → Webhooks):");
  console.log("  https://<your-domain>/api/webhooks/stripe");
  console.log("Events: checkout.session.completed, customer.subscription.deleted\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
