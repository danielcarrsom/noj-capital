#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v psql >/dev/null 2>&1; then
  echo "psql is not installed. Run these in Supabase → SQL Editor (in order):"
  echo "  1) supabase/00_bootstrap_profiles.sql  — creates profiles + RLS if missing"
  echo "  2) supabase/FULL_SETUP.sql             — full app schema (run once on a new project)"
  exit 1
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  if [[ -f .env.local ]]; then
    # shellcheck disable=SC1091
    set -a && source .env.local && set +a || true
  fi
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "Set DATABASE_URL to your Supabase Postgres connection string (Project Settings → Database), then:"
  echo "  DATABASE_URL='postgresql://...' npm run db:bootstrap"
  exit 1
fi

echo "Applying supabase/00_bootstrap_profiles.sql ..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$ROOT/supabase/00_bootstrap_profiles.sql"

echo ""
echo "Profiles + RLS are in place. Run supabase/phase11_plan_tiers_v2.sql (npm run db:phase11) for plan tier v2 + sales_inquiries."
echo "If psql is available, you can also run: psql \"\$DATABASE_URL\" -v ON_ERROR_STOP=0 -f \"$ROOT/supabase/FULL_SETUP.sql\""
echo "Done."
