-- =====================================================================
-- Fiapo Growth — fase 2 (parte 1): fila de jobs e medições do PageSpeed
-- Rode depois da 0001. Pode rodar de novo sem erro.
-- Escrita: só o servidor (service_role). Leitura: membros do tenant.
-- =====================================================================

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  site_id uuid references sites(id) on delete cascade,
  type text not null check (type in ('psi_run')),
  payload jsonb not null default '{}'::jsonb,
  dedupe_key text,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  attempts int not null default 0,
  run_after timestamptz not null default now(),
  locked_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists jobs_pick_idx on jobs (status, run_after);
create index if not exists jobs_tenant_idx on jobs (tenant_id, created_at desc);
-- no máximo um job pendente por chave (evita duplicar a medição diária)
create unique index if not exists jobs_dedupe_idx on jobs (dedupe_key) where status in ('queued', 'running') and dedupe_key is not null;

create table if not exists psi_runs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  site_id uuid not null references sites(id) on delete cascade,
  url text not null,
  strategy text not null check (strategy in ('mobile', 'desktop')),
  performance smallint check (performance between 0 and 100),
  accessibility smallint check (accessibility between 0 and 100),
  best_practices smallint check (best_practices between 0 and 100),
  seo smallint check (seo between 0 and 100),
  lcp_ms integer,
  fcp_ms integer,
  tbt_ms integer,
  cls numeric(6, 3),
  field_data jsonb,                       -- dados reais de usuários (CrUX), quando o Google tem
  fetched_at timestamptz not null default now()
);
create index if not exists psi_runs_site_idx on psi_runs (tenant_id, site_id, strategy, fetched_at desc);

alter table jobs enable row level security;
alter table psi_runs enable row level security;

drop policy if exists jobs_select on jobs;
create policy jobs_select on jobs for select to authenticated using (is_tenant_member(tenant_id));
drop policy if exists psi_select on psi_runs;
create policy psi_select on psi_runs for select to authenticated using (is_tenant_member(tenant_id));
revoke all on jobs, psi_runs from anon;

-- Pega até n jobs prontos, travando-os (vários executores não pegam o mesmo). Só o servidor chama.
create or replace function claim_jobs(n int)
returns setof jobs language plpgsql security definer set search_path = '' as $$
begin
  return query
  update public.jobs j set status = 'running', locked_at = now(), attempts = j.attempts + 1
  where j.id in (
    select id from public.jobs
    where (status = 'queued' and run_after <= now())
       or (status = 'running' and locked_at < now() - interval '10 minutes')   -- recupera jobs travados
    order by run_after
    limit n
    for update skip locked
  )
  returning j.*;
end $$;
revoke all on function claim_jobs(int) from public, anon, authenticated;
grant execute on function claim_jobs(int) to service_role;
