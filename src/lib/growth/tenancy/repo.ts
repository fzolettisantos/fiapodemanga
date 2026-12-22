import "server-only";
import { supabaseAuthClient } from "@/lib/admin/auth";
import { isLiveConfigured } from "@/lib/admin/env";
import { isTenantRole } from "./roles";
import type { Site, TenantAccess } from "./types";

/** Tenant de demonstração: só aparece sem Supabase, sempre com faixa de aviso no painel. */
const demoAccess: TenantAccess = {
  tenant: { id: "demo", slug: "fiapo-de-manga", name: "Fiapo de Manga (demonstração)" },
  role: "owner",
  demo: true,
};
const demoSites: Site[] = [{ id: "demo-site", tenantId: "demo", domain: "www.fiapodemanga.com.br", locale: "pt-BR" }];

/**
 * Leitura com a sessão da pessoa (JWT): o RLS do banco decide o que ela enxerga.
 * Nunca usa a chave de servidor.
 */
export async function listMyTenants(): Promise<TenantAccess[]> {
  if (!isLiveConfigured()) return [demoAccess];
  const supabase = await supabaseAuthClient();
  const { data, error } = await supabase
    .from("tenant_members")
    .select("role, tenants!inner(id, slug, name)")
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  return data.flatMap((row) => {
    const t = Array.isArray(row.tenants) ? row.tenants[0] : row.tenants;
    return t && isTenantRole(row.role) ? [{ tenant: { id: t.id, slug: t.slug, name: t.name }, role: row.role, demo: false }] : [];
  });
}

/** Acesso a um tenant pelo slug, ou null (não existe ou a pessoa não é membro — indistinguível de propósito). */
export async function getTenantAccess(slug: string): Promise<TenantAccess | null> {
  const all = await listMyTenants();
  return all.find((a) => a.tenant.slug === slug) ?? null;
}

export async function listSites(access: TenantAccess): Promise<Site[]> {
  if (access.demo) return demoSites;
  const supabase = await supabaseAuthClient();
  const { data, error } = await supabase
    .from("sites")
    .select("id, tenant_id, domain, locale, gsc_property, ga4_property_id")
    .eq("tenant_id", access.tenant.id)
    .order("domain");
  if (error || !data) return [];
  return data.map((s) => ({
    id: s.id,
    tenantId: s.tenant_id,
    domain: s.domain,
    locale: s.locale,
    gscProperty: s.gsc_property ?? undefined,
    ga4PropertyId: s.ga4_property_id ?? undefined,
  }));
}

export type PsiRow = {
  siteId: string;
  strategy: "mobile" | "desktop";
  performance: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  seo: number | null;
  lcpMs: number | null;
  cls: number | null;
  fetchedAt: string;
};

/** Última medição do PageSpeed por site e estratégia (leitura pelo RLS). */
export async function latestPsi(access: TenantAccess): Promise<PsiRow[]> {
  if (access.demo) return [];
  const supabase = await supabaseAuthClient();
  const { data } = await supabase
    .from("psi_runs")
    .select("site_id, strategy, performance, accessibility, best_practices, seo, lcp_ms, cls, fetched_at")
    .eq("tenant_id", access.tenant.id)
    .order("fetched_at", { ascending: false })
    .limit(40);
  const seen = new Set<string>();
  const out: PsiRow[] = [];
  for (const r of data ?? []) {
    const key = `${r.site_id}:${r.strategy}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      siteId: r.site_id, strategy: r.strategy, performance: r.performance, accessibility: r.accessibility,
      bestPractices: r.best_practices, seo: r.seo, lcpMs: r.lcp_ms, cls: r.cls === null ? null : Number(r.cls), fetchedAt: r.fetched_at,
    });
  }
  return out;
}

/** Último erro de job do tenant, para explicar por que ainda não há medição. */
export async function lastJobError(access: TenantAccess): Promise<string | null> {
  if (access.demo) return null;
  const supabase = await supabaseAuthClient();
  const { data } = await supabase
    .from("jobs").select("last_error").eq("tenant_id", access.tenant.id).not("last_error", "is", null)
    .order("created_at", { ascending: false }).limit(1);
  return data?.[0]?.last_error ?? null;
}

export type GscOverview = { clicks: number; impressions: number; ctr: number | null; avgPosition: number | null; lastDate: string | null };
export type GscQuery = { query: string; clicks: number; impressions: number; ctr: number | null; avgPosition: number | null };

/** Resumo e principais consultas dos últimos 28 dias (funções SQL com RLS de quem chama). */
export async function gscSummary(access: TenantAccess): Promise<{ overview: GscOverview; queries: GscQuery[] } | null> {
  if (access.demo) return null;
  const supabase = await supabaseAuthClient();
  const [o, q] = await Promise.all([
    supabase.rpc("gsc_overview", { p_tenant: access.tenant.id, p_days: 28 }),
    supabase.rpc("gsc_top_queries", { p_tenant: access.tenant.id, p_days: 28, p_limit: 10 }),
  ]);
  const row = (o.data as Array<Record<string, unknown>> | null)?.[0];
  if (!row || !row.last_date) return null; // nenhum dado sincronizado ainda
  return {
    overview: {
      clicks: Number(row.clicks), impressions: Number(row.impressions),
      ctr: row.ctr === null ? null : Number(row.ctr), avgPosition: row.avg_position === null ? null : Number(row.avg_position),
      lastDate: String(row.last_date),
    },
    queries: ((q.data as Array<Record<string, unknown>> | null) ?? []).map((x) => ({
      query: String(x.query), clicks: Number(x.clicks), impressions: Number(x.impressions),
      ctr: x.ctr === null ? null : Number(x.ctr), avgPosition: x.avg_position === null ? null : Number(x.avg_position),
    })),
  };
}
