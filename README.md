# NOJ Capital MVP

Modern full-stack MVP for NOJ Capital: investor-readiness infrastructure for Latin American founders.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase (Auth + Postgres + Storage)
- Stripe-ready billing routes
- Rules-based readiness scoring and marketplace matching

## Implemented Foundations

- Public site pages: home, FINPREP, about, contact, pricing
- Auth flows: sign up, sign in, role-aware redirect
- Dashboard sections for founders, investors, marketplace, settings
- Founder Phase 2 workspace:
  - `/dashboard/founder/packages`
  - Real multi-step workflow forms wired to API routes
- Phase 3 controls:
  - Step gating + status transition checks in founder workflow
  - Role- and plan-aware dashboard guards (`src/lib/authz.ts`)
  - Marketplace recompute endpoint from live founder/investor profile data
- Phase 4 hardening:
  - Supabase RLS + storage object policies (`supabase/rls.sql`)
  - Stripe webhook plan sync (`/api/payments/webhook`)
  - Ownership checks tightened in founder document/share routes
  - Investor/founder interaction timeline (`package_interactions`)
- Phase 5 admin console:
  - Admin dashboard at `/dashboard/admin`
  - FINPREP resource CRUD moderation
  - Document review queue with status actions
  - Package review queue with admin status controls
  - User role and plan moderation tools
- Phase 6 governance:
  - Scoped admin permissions (`admin_scopes`)
  - Admin audit log trail (`admin_audit_logs`)
  - Bulk moderation endpoints for document/package reviews
  - Admin history feed in dashboard console
- Phase 7 analytics:
  - Admin analytics endpoint for pipeline/review/conversion/billing KPIs
  - 14-day trend snapshot for interactions and shares
  - Audit filters (`action`, `target_type`, `actor_user_id`)
  - CSV audit export endpoint for compliance and reporting
- Phase 8 investor package access:
  - Permission matrix (`summary_only`, `documents_view`, `documents_download`) on `package_access_grants`
  - Optional grant expiry; founder revoke via `/api/founder/access-grants`
  - Investor overview and document APIs with grant checks
  - Signed URLs for storage objects via service role (investors do not get blanket storage ACLs)
  - Investor dashboard UI for shared packages (`InvestorSharedPackages`)
- API routes for:
  - auth (`/api/auth/sign-up`, `/api/auth/sign-in`)
  - FINPREP resources (`/api/finprep/resources`)
  - readiness scoring (`/api/founder/readiness`)
  - founder application persistence (`/api/founder/application`)
  - package creation/list/update (`/api/founder/packages`)
  - package summary fetch (`/api/founder/packages/[packageId]/summary`)
  - package status transitions (`/api/founder/packages/[packageId]/transition`)
  - document upload metadata (`/api/founder/documents`)
  - package sharing tracking (`/api/founder/shares`)
  - founder access grant revoke/list (`/api/founder/access-grants`)
  - investor shared packages (`/api/investor/shared-packages`)
  - investor package overview (`/api/investor/packages/[packageId]/overview`)
  - investor package documents (`/api/investor/packages/[packageId]/documents`)
  - investor signed URL for one document (`/api/investor/packages/[packageId]/documents/[documentId]/signed-url`)
  - investor share status updates (`/api/founder/shares/[shareId]/status`)
  - marketplace matching (`/api/marketplace/match`)
  - marketplace match recompute (`/api/marketplace/recompute`)
  - interaction timeline (`/api/marketplace/interactions`)
  - Stripe webhook (`/api/payments/webhook`)
  - admin FINPREP CRUD (`/api/admin/finprep/resources`)
  - admin document review (`/api/admin/documents/review`)
  - admin package review (`/api/admin/packages/review`)
  - admin package review bulk (`/api/admin/packages/review/bulk`)
  - admin user moderation (`/api/admin/users`)
  - admin scopes management (`/api/admin/scopes`)
  - admin audit feed (`/api/admin/audit`)
  - admin audit CSV export (`/api/admin/audit/export`)
  - admin document review bulk (`/api/admin/documents/review/bulk`)
  - admin analytics dashboard data (`/api/admin/analytics`)
  - Stripe checkout bootstrap (`/api/payments/create-checkout-session`)
- Domain logic modules:
  - `src/lib/scoring.ts` (readiness engine v1)
  - `src/lib/matching.ts` (investor-founder fit scoring)
  - `src/lib/plans.ts` (feature gating model)
- Supabase schema in `supabase/schema.sql` for users, profiles, packages, documents, matches, shares, and payments.

## Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy env file:

   ```bash
   cp .env.example .env.local
   ```

3. Fill Supabase and Stripe keys in `.env.local` (including `SUPABASE_SERVICE_ROLE_KEY` for investor signed URLs and webhooks). Set `ADMIN_EMAIL` to the Supabase Auth user email allowed to use `/admin/login` (must have `profiles.role = admin`).

4. Apply SQL in Supabase → SQL editor (fresh project: run the combined file once):

   - **`supabase/FULL_SETUP.sql`** — creates all tables, enums, and RLS policies (recommended).

   Incremental / repo maintenance order if you prefer separate files:

   - `supabase/schema.sql` then `supabase/rls.sql` (and `phase4.sql` / `phase6.sql` / `phase8.sql` only if you are upgrading an older database that predates those migrations).

5. Create storage bucket:

   - `founder-documents`

6. Start app:

   ```bash
   npm run dev
   ```

## Next Build Steps

- Add robust RLS policies per role and per package visibility
- Wire server actions + typed DB layer for all CRUD forms
- Build full founder workflow UI with step-level validation
- Add package PDF generation and official email delivery
- Add Stripe webhook handling and plan upgrade/downgrade flows
