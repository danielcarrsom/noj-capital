#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v psql >/dev/null 2>&1; then
  echo "psql is not installed. Run supabase/phase11_plan_tiers_v2.sql in Supabase → SQL Editor."
  exit 1
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  if [[ -f .env.local ]]; then
    # shellcheck disable=SC1091
    set -a && source .env.local && set +a || true
  fi
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "Set DATABASE_URL to your Supabase Postgres connection string, then: npm run db:phase11"
  exit 1
fi

echo "Applying supabase/phase11_plan_tiers_v2.sql ..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$ROOT/supabase/phase11_plan_tiers_v2.sql"
echo "Done."
