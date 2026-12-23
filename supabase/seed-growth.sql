-- Cria o tenant da Fiapo de Manga e dá acesso de dono a um e-mail que já fez login no admin.
-- Troque o e-mail abaixo e rode UMA vez no SQL Editor do Supabase (depois da migration 0001).
with t as (
  insert into tenants (slug, name) values ('fiapo-de-manga', 'Fiapo de Manga')
  on conflict (slug) do update set name = excluded.name
  returning id
), s as (
  insert into sites (tenant_id, domain)
  select id, 'www.fiapodemanga.com.br' from t
  on conflict (tenant_id, domain) do nothing
)
insert into tenant_members (tenant_id, user_id, role)
select t.id, u.id, 'owner' from t, auth.users u
where lower(u.email) = lower('francisco.zoletti@gmail.com')
on conflict (tenant_id, user_id) do update set role = excluded.role;
