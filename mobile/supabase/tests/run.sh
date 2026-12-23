#!/bin/sh
# local Postgres check of schema + RLS. usage: PGURL=postgres://... sh supabase/tests/run.sh
set -e
cd "$(dirname "$0")"
for f in stub.sql ../migrations/*.sql rls.sql; do psql "$PGURL" -q -v ON_ERROR_STOP=1 -f "$f"; done
