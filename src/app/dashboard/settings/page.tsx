import { Card } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl text-ink">Account Settings</h1>
      <Card title="Plan & Billing">
        Free, Investor-Ready, and Growth tier controls with Stripe-ready plumbing.
      </Card>
      <Card title="Role & Profile">
        Update role-specific information and account preferences.
      </Card>
    </div>
  );
}
