-- Agenda a rotina diária do Growth no Supabase Cron.
-- ANTES: (1) defina CRON_SECRET na Vercel (um texto aleatório com 32+ caracteres) e faça redeploy;
--        (2) ative as extensões pg_cron e pg_net (Database → Extensions);
--        (3) troque os dois textos entre <...> abaixo. Rode UMA vez no SQL Editor.
-- O segredo fica no Vault do Supabase, não no texto do agendamento.
select vault.create_secret('<O-MESMO-VALOR-DO-CRON_SECRET>', 'growth_cron_secret');

select cron.schedule(
  'growth-diario',
  '15 9 * * *',   -- todo dia às 09:15 UTC (06:15 em Brasília)
  $$
  select net.http_post(
    url := 'https://www.fiapodemanga.com.br/api/growth/jobs/run',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'growth_cron_secret'),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);
-- Para desligar: select cron.unschedule('growth-diario');
