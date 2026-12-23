-- Isolamento das tabelas da fase 2 (jobs e psi_runs) e proteção de claim_jobs.
\set ON_ERROR_STOP on
begin;
set local role postgres;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a@x.com'), ('00000000-0000-0000-0000-0000000000b1', 'b@x.com');
insert into tenants (id, slug, name) values
  ('10000000-0000-0000-0000-0000000000a1', 'a', 'A'), ('10000000-0000-0000-0000-0000000000b1', 'b', 'B');
insert into tenant_members values
  ('10000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a1', 'owner', now()),
  ('10000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000b1', 'owner', now());
insert into sites (id, tenant_id, domain) values
  ('20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-0000000000a1', 'a.com'),
  ('20000000-0000-0000-0000-0000000000b1', '10000000-0000-0000-0000-0000000000b1', 'b.com');
insert into psi_runs (tenant_id, site_id, url, strategy, performance) values
  ('10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'https://a.com/', 'mobile', 90),
  ('10000000-0000-0000-0000-0000000000b1', '20000000-0000-0000-0000-0000000000b1', 'https://b.com/', 'mobile', 50);
insert into jobs (tenant_id, site_id, type, dedupe_key) values
  ('10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'psi_run', 'psi:a:mobile'),
  ('10000000-0000-0000-0000-0000000000b1', '20000000-0000-0000-0000-0000000000b1', 'psi_run', 'psi:b:mobile');

do $$
declare n int;
begin
  -- dedupe: segundo job pendente com a mesma chave é recusado
  begin
    insert into jobs (tenant_id, type, dedupe_key) values ('10000000-0000-0000-0000-0000000000a1', 'psi_run', 'psi:a:mobile');
    raise exception 'dedupe falhou';
  exception when unique_violation then null; end;

  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true);
  set local role authenticated;
  select count(*) into n from psi_runs; if n <> 1 then raise exception 'A vê % medições (esperado 1)', n; end if;
  select count(*) into n from jobs; if n <> 1 then raise exception 'A vê % jobs (esperado 1)', n; end if;
  begin
    insert into psi_runs (tenant_id, site_id, url, strategy) values ('10000000-0000-0000-0000-0000000000a1', '20000000-0000-0000-0000-0000000000a1', 'x', 'mobile');
    raise exception 'usuário conseguiu gravar medição';
  exception when insufficient_privilege then null; end;
  begin
    insert into jobs (tenant_id, type) values ('10000000-0000-0000-0000-0000000000a1', 'psi_run');
    raise exception 'usuário conseguiu criar job';
  exception when insufficient_privilege then null; end;
  begin
    perform * from claim_jobs(1);
    raise exception 'usuário executou claim_jobs';
  exception when insufficient_privilege then null; end;

  -- service_role: pega um job e o trava
  set local role service_role;
  select count(*) into n from claim_jobs(1); if n <> 1 then raise exception 'claim_jobs devolveu %', n; end if;
  select count(*) into n from jobs where status = 'running'; if n <> 1 then raise exception 'esperava 1 job em execução'; end if;
end $$;
rollback;
\echo 'OK: isolamento da fase 2'
