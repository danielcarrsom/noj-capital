import { InvestorDealBoard } from "@/components/portal/investor-deal-board";

export default function InvestorDealsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-light tracking-tight text-ink md:text-4xl">Deal flow</h1>
        <p className="mt-2 text-sm tracking-[0.01em] text-ink-muted">
          Curated inbound packages and marketplace matches. Accept to signal interest, or pass to close the loop.
        </p>
      </div>
      <InvestorDealBoard />
    </div>
  );
}
