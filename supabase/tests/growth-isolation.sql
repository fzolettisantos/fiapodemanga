-- Teste de isolamento entre tenants. Roda em um Postgres local com os papéis do Supabase
-- (veja scripts/test-growth-db.sh). Falha (raise exception) se algum cliente enxergar dados de outro.
\set ON_ERROR_STOP on
begin;
set local role postgres;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@x.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@x.com'),
  ('00000000-0000-0000-0000-00000000000c', 'viewer-a@x.com');
insert into tenants (id, slug, name) values
  ('10000000-0000-0000-0000-00000000000a', 'cliente-a', 'Cliente A'),
  ('10000000-0000-0000-0000-00000000000b', 'cliente-b', 'Cliente B');
insert into tenant_members (tenant_id, user_id, role) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'owner'),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'owner'),
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000c', 'viewer');
insert into sites (tenant_id, domain) values
  ('10000000-0000-0000-0000-00000000000a', 'a.com.br'),
  ('10000000-0000-0000-0000-00000000000b', 'b.com.br');

do $$
declare n int;
begin
  -- Usuário A: só vê o tenant A e o site de A
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  set local role authenticated;
  select count(*) into n from tenants; if n <> 1 then raise exception 'A vê % tenants (esperado 1)', n; end if;
  select count(*) into n from tenants where slug = 'cliente-b'; if n <> 0 then raise exception 'A enxerga o tenant B'; end if;
  select count(*) into n from sites; if n <> 1 then raise exception 'A vê % sites (esperado 1)', n; end if;
  select count(*) into n from tenant_members; if n <> 2 then raise exception 'A vê % membros (esperado 2)', n; end if;

  -- A não grava site no tenant B
  begin
    insert into sites (tenant_id, domain) values ('10000000-0000-0000-0000-00000000000b', 'invasao.com.br');
    raise exception 'A conseguiu inserir site no tenant B';
  exception when insufficient_privilege then null; end;

  -- A não se promove nem entra em outro tenant
  begin
    insert into tenant_members (tenant_id, user_id, role) values ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000a', 'owner');
    raise exception 'A conseguiu entrar no tenant B';
  exception when insufficient_privilege then null; end;

  -- A (dono) cria site no próprio tenant
  insert into sites (tenant_id, domain) values ('10000000-0000-0000-0000-00000000000a', 'novo-a.com.br');

  -- Viewer de A: lê, mas não escreve
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true);
  select count(*) into n from sites; if n <> 2 then raise exception 'viewer vê % sites (esperado 2)', n; end if;
  begin
    insert into sites (tenant_id, domain) values ('10000000-0000-0000-0000-00000000000a', 'viewer.com.br');
    raise exception 'viewer conseguiu inserir site';
  exception when insufficient_privilege then null; end;
  update sites set domain = 'hack.com.br' where tenant_id = '10000000-0000-0000-0000-00000000000a';
  get diagnostics n = row_count; if n <> 0 then raise exception 'viewer alterou % sites', n; end if;

  -- Usuário B não vê nada de A
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
  select count(*) into n from sites where domain like '%a.com.br'; if n <> 0 then raise exception 'B enxerga sites de A'; end if;

  -- Anônimo: nada
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  begin
    perform 1 from tenants;
    raise exception 'anon leu tenants';
  exception when insufficient_privilege then null; end;
end $$;

rollback;
\echo 'OK: isolamento entre tenants'
