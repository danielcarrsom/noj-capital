/** Shared founder document checklist (client + server safe; no `next/headers`). */
export const requiredDocumentTypes = [
  "incorporation_documents",
  "roc_certificate",
  "financial_statements",
  "cap_table",
  "bank_statements",
  "business_plan",
  "tax_returns",
  "legal_contracts",
  "governance_documents",
  "pitch_deck"
] as const;
