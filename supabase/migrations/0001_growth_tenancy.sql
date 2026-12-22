-- =====================================================================
-- Fiapo Growth — fase 1: multi-tenant (clientes, membros e sites)
-- Rode no SQL Editor do Supabase (ou `supabase db push`). Pode rodar de novo sem erro.
--
-- Isolamento: todas as tabelas têm RLS ligado. Quem está logado só enxerga os tenants
-- dos quais é membro. Escrita em `tenants` e `tenant_members` é só do servidor
-- (service_role). O front-end nunca recebe a chave service_role.
-- =====================================================================

create extension if not exists pgcrypto;

-- Cliente da plataforma (um por cliente da Fiapo; o 1º é a própria Fiapo de Manga)
create table if not exists tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  client_id uuid references clients(id) on delete set null,   -- ligação opcional com a cobrança
  created_at timestamptz not null default now()
);

-- Quem pode acessar cada tenant, e com qual papel
create table if not exists tenant_members (
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);
create index if not exists tenant_members_user_idx on tenant_members (user_id);

-- Sites de cada tenant
create table if not exists sites (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  domain text not null check (domain = lower(domain) and domain !~ '[/\s]'),
  locale text not null default 'pt-BR',
  gsc_property text,            -- ex.: sc-domain:exemplo.com.br
  ga4_property_id text,         -- ex.: 123456789
  created_at timestamptz not null default now(),
  unique (tenant_id, domain)
);
create index if not exists sites_tenant_idx on sites (tenant_id);

-- Registro de auditoria por tenant (só o servidor grava)
create table if not exists growth_audit_log (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  actor text not null,
  action text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists growth_audit_tenant_idx on growth_audit_log (tenant_id, created_at desc);

-- Funções de acesso (security definer para não recair no RLS de tenant_members)
create or replace function is_tenant_member(t uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tenant_members m where m.tenant_id = t and m.user_id = auth.uid()
  );
$$;

create or replace function has_tenant_role(t uuid, roles text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tenant_members m
    where m.tenant_id = t and m.user_id = auth.uid() and m.role = any (roles)
  );
$$;

alter table tenants enable row level security;
alter table tenant_members enable row level security;
alter table sites enable row level security;
alter table growth_audit_log enable row level security;

drop policy if exists tenants_select on tenants;
create policy tenants_select on tenants for select to authenticated using (is_tenant_member(id));

drop policy if exists members_select on tenant_members;
create policy members_select on tenant_members for select to authenticated using (is_tenant_member(tenant_id));

drop policy if exists sites_select on sites;
create policy sites_select on sites for select to authenticated using (is_tenant_member(tenant_id));
drop policy if exists sites_insert on sites;
create policy sites_insert on sites for insert to authenticated with check (has_tenant_role(tenant_id, array['owner', 'editor']));
drop policy if exists sites_update on sites;
create policy sites_update on sites for update to authenticated
  using (has_tenant_role(tenant_id, array['owner', 'editor']))
  with check (has_tenant_role(tenant_id, array['owner', 'editor']));
drop policy if exists sites_delete on sites;
create policy sites_delete on sites for delete to authenticated using (has_tenant_role(tenant_id, array['owner']));

drop policy if exists audit_select on growth_audit_log;
create policy audit_select on growth_audit_log for select to authenticated using (is_tenant_member(tenant_id));

-- Sem política de escrita em tenants, tenant_members e growth_audit_log: só service_role grava.
-- Nada é legível sem login.
revoke all on tenants, tenant_members, sites, growth_audit_log from anon;
revoke all on function is_tenant_member(uuid), has_tenant_role(uuid, text[]) from public, anon;
grant execute on function is_tenant_member(uuid), has_tenant_role(uuid, text[]) to authenticated, service_role;
