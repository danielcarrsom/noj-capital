"use client";

import { NojAssistant } from "@/components/portal/noj-assistant";

export function AdminAssistant({ userName }: { userName: string }) {
  return (
    <NojAssistant
      side="founder"
      userRole="admin"
      userName={userName}
      companyName="NOJ Capital Admin"
      planTier="admin"
    />
  );
}

export function openAdminAssistant() {
  window.dispatchEvent(new Event("noj-admin-assistant-open"));
}
