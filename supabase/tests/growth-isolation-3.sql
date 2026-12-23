-- Isolamento do Search Console (gsc_daily e funções de resumo).
\set ON_ERROR_STOP on
begin;
set local role postgres;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a2', 'a@x.com'), ('00000000-0000-0000-0000-0000000000b2', 'b@x.com');
insert into tenants (id, slug, name) values
  ('10000000-0000-0000-0000-0000000000a2', 'a2', 'A'), ('10000000-0000-0000-0000-0000000000b2', 'b2', 'B');
insert into tenant_members values
  ('10000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000a2', 'owner', now()),
  ('10000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000b2', 'owner', now());
insert into sites (id, tenant_id, domain) values
  ('20000000-0000-0000-0000-0000000000a2', '10000000-0000-0000-0000-0000000000a2', 'a2.com'),
  ('20000000-0000-0000-0000-0000000000b2', '10000000-0000-0000-0000-0000000000b2', 'b2.com');
insert into gsc_daily values
  ('10000000-0000-0000-0000-0000000000a2', '20000000-0000-0000-0000-0000000000a2', current_date - 3, 'consulta a', 'https://a2.com/', 10, 100, 0.1, 5),
  ('10000000-0000-0000-0000-0000000000a2', '20000000-0000-0000-0000-0000000000a2', current_date - 4, 'consulta a', 'https://a2.com/', 5, 100, 0.05, 7),
  ('10000000-0000-0000-0000-0000000000b2', '20000000-0000-0000-0000-0000000000b2', current_date - 3, 'consulta b', 'https://b2.com/', 99, 999, 0.1, 1);
-- chave primária impede duplicar a mesma linha (upsert depende disso)
do $$ begin
  begin
    insert into gsc_daily values ('10000000-0000-0000-0000-0000000000a2', '20000000-0000-0000-0000-0000000000a2', current_date - 3, 'consulta a', 'https://a2.com/', 1, 1, 1, 1);
    raise exception 'duplicata aceita';
  exception when unique_violation then null; end;
end $$;

do $$
declare n int; c bigint; q text;
begin
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a2', true);
  set local role authenticated;
  select count(*) into n from gsc_daily; if n <> 2 then raise exception 'A vê % linhas (esperado 2)', n; end if;
  select clicks into c from gsc_overview('10000000-0000-0000-0000-0000000000a2'); if c <> 15 then raise exception 'cliques A = % (esperado 15)', c; end if;
  -- A pedindo os dados do tenant B pelas funções: RLS devolve zero
  select clicks into c from gsc_overview('10000000-0000-0000-0000-0000000000b2'); if c <> 0 then raise exception 'A leu cliques de B pela função (%)', c; end if;
  select count(*) into n from gsc_top_queries('10000000-0000-0000-0000-0000000000b2'); if n <> 0 then raise exception 'A leu consultas de B pela função'; end if;
  select query into q from gsc_top_queries('10000000-0000-0000-0000-0000000000a2') limit 1; if q <> 'consulta a' then raise exception 'consulta errada: %', q; end if;
  begin
    insert into gsc_daily values ('10000000-0000-0000-0000-0000000000a2', '20000000-0000-0000-0000-0000000000a2', current_date, 'x', 'y', 1, 1, 1, 1);
    raise exception 'usuário gravou em gsc_daily';
  exception when insufficient_privilege then null; end;
end $$;
rollback;
\echo 'OK: isolamento do Search Console'
