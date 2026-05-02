import { InvestorDealBoard } from "@/components/portal/investor-deal-board";

export default function InvestorDealsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Deal flow</h1>
        <p className="mt-2 text-sm text-noj-dim">
          Curated inbound packages and marketplace matches. Accept to signal interest, or pass to close the loop.
        </p>
      </div>
      <InvestorDealBoard />
    </div>
  );
}
