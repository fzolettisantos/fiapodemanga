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
