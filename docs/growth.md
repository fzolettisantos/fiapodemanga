# Fiapo Growth

Plataforma de crescimento orgânico integrada ao site, em `/admin/growth`. Decisões aprovadas:
conta de serviço do Google (GSC/GA4), PageSpeed primeiro, dentro do site (sem subdomínio), planos atuais por ora.

## Fases
0. Fundação — migrations versionadas, testes de isolamento ✅
1. Multi-tenant e painel — tenants, membros, sites, seletor de cliente ✅
2. Integrações (PageSpeed → GSC → GA4), fila de jobs e dashboard
3. Diagnóstico técnico de SEO
4. Central de oportunidades
5. Experimentos (ICE), histórico e resultados
6. IA (Claude) e fluxo de aprovação humana
7. Endurecimento e 1º cliente externo

## Regras
- Isolamento: RLS em todas as tabelas; o painel lê com a sessão da pessoa, nunca com a chave de servidor.
- Sem dados fictícios como se fossem reais: sem integração, a tela mostra "—" e explica.
- Nenhuma alteração automática em sites: tudo passa por aprovação humana.

## Como ligar a fase 1
1. No SQL Editor do Supabase, rode `supabase/migrations/0001_growth_tenancy.sql`.
2. Faça login no `/admin` uma vez, edite o e-mail em `supabase/seed-growth.sql` e rode-o.
3. Abra `/admin/growth`.

## Testes
- `npm test` — papéis e checagens da migration.
- `npm run test:db` — sobe um Postgres local descartável, aplica a migration (duas vezes) e testa que um cliente não vê nem escreve nos dados de outro.
