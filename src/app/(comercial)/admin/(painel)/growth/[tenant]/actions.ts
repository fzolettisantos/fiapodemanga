"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { isLiveConfigured } from "@/lib/admin/env";
import { supabaseAuthClient } from "@/lib/admin/auth";
import { enqueuePsiForSite, runDueJobs } from "@/lib/growth/jobs/service";
import { canWrite } from "@/lib/growth/tenancy/roles";
import { getTenantAccess, listSites } from "@/lib/growth/tenancy/repo";

export type MeasureState = { ok: boolean; message: string } | null;

/** "Medir agora": o servidor confere login, papel e tenant antes de enfileirar qualquer coisa. */
export async function measureNow(_prev: MeasureState, form: FormData): Promise<MeasureState> {
  await requireAdmin();
  if (!isLiveConfigured()) return { ok: false, message: "Modo demonstração: conecte o Supabase para medir de verdade." };
  const slug = String(form.get("tenant") ?? "");
  const siteId = String(form.get("site") ?? "");
  const access = await getTenantAccess(slug);
  if (!access) return { ok: false, message: "Cliente não encontrado." };
  if (!canWrite(access.role)) return { ok: false, message: "Seu papel não permite medir." };
  const site = (await listSites(access)).find((s) => s.id === siteId);
  if (!site) return { ok: false, message: "Site não encontrado neste cliente." };

  // no máximo uma medição a cada 5 minutos por site
  const supabase = await supabaseAuthClient();
  const since = new Date(Date.now() - 5 * 60_000).toISOString();
  const { count } = await supabase.from("psi_runs").select("id", { count: "exact", head: true }).eq("site_id", site.id).gte("fetched_at", since);
  if (count) return { ok: false, message: "Já houve uma medição nos últimos 5 minutos. Aguarde um pouco." };

  await enqueuePsiForSite({ id: site.id, tenantId: access.tenant.id, domain: site.domain });
  const { ran } = await runDueJobs();
  revalidatePath(`/admin/growth/${slug}`);
  return { ok: true, message: ran ? "Medição concluída (veja a tabela)." : "Medição na fila; ela roda em instantes." };
}
