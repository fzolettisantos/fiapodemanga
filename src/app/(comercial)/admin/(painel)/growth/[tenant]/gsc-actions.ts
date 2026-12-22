"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, supabaseAuthClient } from "@/lib/admin/auth";
import { isLiveConfigured } from "@/lib/admin/env";
import { isValidGscProperty } from "@/lib/growth/integrations/gsc";
import { enqueueGscForSite, runDueJobs } from "@/lib/growth/jobs/service";
import { getTenantAccess, listSites } from "@/lib/growth/tenancy/repo";
import { canWrite } from "@/lib/growth/tenancy/roles";

export type GscState = { ok: boolean; message: string } | null;

/** Salva a propriedade do Search Console do site (RLS confere o papel) e sincroniza em seguida. */
export async function saveGscProperty(_prev: GscState, form: FormData): Promise<GscState> {
  await requireAdmin();
  if (!isLiveConfigured()) return { ok: false, message: "Modo demonstração: conecte o Supabase." };
  const slug = String(form.get("tenant") ?? "");
  const siteId = String(form.get("site") ?? "");
  const property = String(form.get("property") ?? "").trim().toLowerCase();
  if (!isValidGscProperty(property)) return { ok: false, message: "Formato inválido. Use sc-domain:seudominio.com.br ou a URL completa com https:// e / no final." };
  const access = await getTenantAccess(slug);
  if (!access || !canWrite(access.role)) return { ok: false, message: "Sem permissão." };
  const site = (await listSites(access)).find((s) => s.id === siteId);
  if (!site) return { ok: false, message: "Site não encontrado neste cliente." };

  const supabase = await supabaseAuthClient();
  const { error } = await supabase.from("sites").update({ gsc_property: property }).eq("id", site.id).eq("tenant_id", access.tenant.id);
  if (error) return { ok: false, message: "Não consegui salvar." };

  await enqueueGscForSite({ id: site.id, tenantId: access.tenant.id, gscProperty: property });
  const { ran } = await runDueJobs();
  revalidatePath(`/admin/growth/${slug}`);
  return { ok: true, message: ran ? "Salvo e sincronizado. Veja os dados abaixo; se estiver vazio, veja o aviso de erro." : "Salvo. A sincronização roda em instantes." };
}
