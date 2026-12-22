#!/usr/bin/env bash
# Aplica as migrations do Growth em um Postgres local descartável e roda o teste de isolamento.
# Requer o Postgres instalado (initdb, pg_ctl, psql). Não toca em nenhum banco real.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN="$(ls -d /usr/lib/postgresql/*/bin | tail -1)"
DIR="$(mktemp -d)"; chown postgres "$DIR" 2>/dev/null || true
PORT=54399
run() { if [ "$(id -u)" = 0 ]; then su postgres -c "$*"; else bash -c "$*"; fi; }
cleanup() { run "$BIN/pg_ctl -D $DIR/data stop -m immediate >/dev/null 2>&1" || true; rm -rf "$DIR"; }
trap cleanup EXIT
run "$BIN/initdb -D $DIR/data -A trust >/dev/null"
run "$BIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/log -w start >/dev/null"
PSQL="psql -h $DIR -p $PORT -U postgres -q -v ON_ERROR_STOP=1"
run "$PSQL -d postgres" <<'SQL'
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
-- stub mínimo da tabela de cobrança referenciada por tenants.client_id
create table public.clients (id uuid primary key);
SQL
run "$PSQL -d postgres -f $ROOT/supabase/migrations/0001_growth_tenancy.sql"
run "$PSQL -d postgres -f $ROOT/supabase/migrations/0002_growth_pagespeed.sql"
run "$PSQL -d postgres -f $ROOT/supabase/migrations/0003_growth_gsc.sql"
# idempotência: roda tudo de novo
run "$PSQL -d postgres -f $ROOT/supabase/migrations/0001_growth_tenancy.sql"
run "$PSQL -d postgres -f $ROOT/supabase/migrations/0002_growth_pagespeed.sql"
run "$PSQL -d postgres -f $ROOT/supabase/migrations/0003_growth_gsc.sql"
run "$PSQL -d postgres -f $ROOT/supabase/tests/growth-isolation.sql"
run "$PSQL -d postgres -f $ROOT/supabase/tests/growth-isolation-2.sql"
run "$PSQL -d postgres -f $ROOT/supabase/tests/growth-isolation-3.sql"
