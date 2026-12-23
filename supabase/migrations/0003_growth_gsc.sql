-- =====================================================================
-- Fiapo Growth — fase 2 (parte 2): Search Console
-- Rode depois da 0002. Pode rodar de novo sem erro.
-- =====================================================================

-- novo tipo de job
alter table jobs drop constraint if exists jobs_type_check;
alter table jobs add constraint jobs_type_check check (type in ('psi_run', 'gsc_sync'));

-- Dados diários do Search Console (por data, consulta e página)
create table if not exists gsc_daily (
  tenant_id uuid not null references tenants(id) on delete cascade,
  site_id uuid not null references sites(id) on delete cascade,
  date date not null,
  query text not null,
  page text not null,
  clicks integer not null,
  impressions integer not null,
  ctr numeric(7, 6) not null,
  position numeric(7, 3) not null,
  primary key (site_id, date, query, page)
);
create index if not exists gsc_daily_tenant_idx on gsc_daily (tenant_id, site_id, date desc);

alter table gsc_daily enable row level security;
drop policy if exists gsc_select on gsc_daily;
create policy gsc_select on gsc_daily for select to authenticated using (is_tenant_member(tenant_id));
revoke all on gsc_daily from anon;

-- Resumo dos últimos N dias. security invoker: o RLS de quem chama continua valendo.
create or replace function gsc_overview(p_tenant uuid, p_days int default 28)
returns table (clicks bigint, impressions bigint, ctr numeric, avg_position numeric, last_date date)
language sql stable security invoker set search_path = '' as $$
  select coalesce(sum(clicks), 0)::bigint,
         coalesce(sum(impressions), 0)::bigint,
         case when sum(impressions) > 0 then round(sum(clicks)::numeric / sum(impressions), 4) else null end,
         case when sum(impressions) > 0 then round(sum(position * impressions) / sum(impressions), 1) else null end,
         max(date)
  from public.gsc_daily
  where tenant_id = p_tenant and date >= current_date - p_days;
$$;

create or replace function gsc_top_queries(p_tenant uuid, p_days int default 28, p_limit int default 10)
returns table (query text, clicks bigint, impressions bigint, ctr numeric, avg_position numeric)
language sql stable security invoker set search_path = '' as $$
  select query, sum(clicks)::bigint, sum(impressions)::bigint,
         round(sum(clicks)::numeric / nullif(sum(impressions), 0), 4),
         round(sum(position * impressions) / nullif(sum(impressions), 0), 1)
  from public.gsc_daily
  where tenant_id = p_tenant and date >= current_date - p_days
  group by query
  order by sum(clicks) desc, sum(impressions) desc
  limit least(p_limit, 50);
$$;
grant execute on function gsc_overview(uuid, int), gsc_top_queries(uuid, int, int) to authenticated;
