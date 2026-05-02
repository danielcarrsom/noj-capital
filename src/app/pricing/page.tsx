import { SiteHeader } from "@/components/layout/site-header";
import { CheckoutButtons } from "@/components/pricing/checkout-buttons";
import { Card } from "@/components/ui/card";

const plans = [
  {
    name: "Free",
    price: "$0",
    points: ["FINPREP access", "Checklist", "Basic package draft"]
  },
  {
    name: "Investor-Ready",
    price: "$200 one-time",
    points: [
      "Pre-verification",
      "Readiness score",
      "Full package sharing",
      "Marketplace access"
    ]
  },
  {
    name: "Growth",
    price: "$200 + $30/mo",
    points: ["All Investor-Ready features", "Ongoing updates", "Continuous monitoring"]
  }
];

export default function PricingPage() {
  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="text-4xl font-semibold">Pricing</h1>
        <p className="mt-3 text-zinc-300">Choose the right readiness path for your company.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.name} title={plan.name}>
              <p className="text-xl font-semibold">{plan.price}</p>
              <ul className="mt-4 space-y-2 text-sm text-zinc-300">
                {plan.points.map((point) => (
                  <li key={point}>- {point}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
        <CheckoutButtons />
      </section>
    </main>
  );
}
