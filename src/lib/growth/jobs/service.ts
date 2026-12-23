import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { adminEnv, isLiveConfigured } from "@/lib/admin/env";
import { fetchGsc, GscError, syncWindow } from "../integrations/gsc";
import { PsiError, runPsi, type PsiStrategy } from "../integrations/psi";

/**
 * Cliente de SISTEMA (service_role): usado só por jobs e pela rota agendada.
 * Toda escrita carrega o tenant_id explicitamente, vindo de dados já verificados.
 */
function system(): SupabaseClient {
  return createClient(adminEnv.supabaseUrl, adminEnv.serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

const STRATEGIES: PsiStrategy[] = ["mobile", "desktop"];
const MAX_ATTEMPTS = 3;

type JobRow = {
  id: string;
  tenant_id: string;
  site_id: string | null;
  type: string;
  payload: { url?: string; strategy?: PsiStrategy; property?: string };
  attempts: number;
};

/** Enfileira a medição (mobile e desktop) de um site. Repetir o pedido não duplica jobs pendentes. */
export async function enqueuePsiForSite(site: { id: string; tenantId: string; domain: string }): Promise<number> {
  const db = system();
  const url = `https://${site.domain}/`;
  let created = 0;
  for (const strategy of STRATEGIES) {
    const { error } = await db.from("jobs").insert({
      tenant_id: site.tenantId, site_id: site.id, type: "psi_run", payload: { url, strategy }, dedupe_key: `psi:${site.id}:${strategy}`,
    });
    if (!error) created++;
  }
  return created;
}

/** Enfileira a sincronização do Search Console de um site que tem propriedade cadastrada. */
export async function enqueueGscForSite(site: { id: string; tenantId: string; gscProperty: string }): Promise<number> {
  const { error } = await system().from("jobs").insert({
    tenant_id: site.tenantId, site_id: site.id, type: "gsc_sync", payload: { property: site.gscProperty }, dedupe_key: `gsc:${site.id}`,
  });
  return error ? 0 : 1;
}

/** Sites sem medição nas últimas `hours` horas entram na fila (chamado pelo agendador). */
export async function enqueueDueSites(hours = 20): Promise<number> {
  const db = system();
  const { data: sites } = await db.from("sites").select("id, tenant_id, domain, gsc_property");
  if (!sites) return 0;
  const since = new Date(Date.now() - hours * 3600_000).toISOString();
  let created = 0;
  for (const s of sites) {
    const { count } = await db.from("psi_runs").select("id", { count: "exact", head: true }).eq("site_id", s.id).gte("fetched_at", since);
    if (!count) created += await enqueuePsiForSite({ id: s.id, tenantId: s.tenant_id, domain: s.domain });
    if (s.gsc_property && !(await recentlySynced(db, s.id, since))) {
      created += await enqueueGscForSite({ id: s.id, tenantId: s.tenant_id, gscProperty: s.gsc_property });
    }
  }
  return created;
}

async function recentlySynced(db: SupabaseClient, siteId: string, since: string): Promise<boolean> {
  const { count } = await db.from("jobs").select("id", { count: "exact", head: true })
    .eq("site_id", siteId).eq("type", "gsc_sync").eq("status", "done").gte("finished_at", since);
  return Boolean(count);
}

async function runGsc(db: SupabaseClient, job: JobRow): Promise<void> {
  const property = job.payload.property;
  if (!job.site_id || !property) throw new GscError("Job inválido.", false);
  const { count } = await db.from("gsc_daily").select("date", { count: "exact", head: true }).eq("site_id", job.site_id).limit(1);
  const { startDate, endDate } = syncWindow(Boolean(count));
  const rows = await fetchGsc(property, startDate, endDate);
  for (let i = 0; i < rows.length; i += 1000) {
    const chunk = rows.slice(i, i + 1000).map((r) => ({ ...r, tenant_id: job.tenant_id, site_id: job.site_id }));
    const { error } = await db.from("gsc_daily").upsert(chunk, { onConflict: "site_id,date,query,page" });
    if (error) throw new GscError("Não consegui gravar os dados do Search Console.", true);
  }
}

async function runPsiJob(db: SupabaseClient, job: JobRow): Promise<void> {
  if (!job.site_id || !job.payload.url || !job.payload.strategy) throw new PsiError("Job inválido.", false);
  const r = await runPsi(job.payload.url, job.payload.strategy, process.env.PAGESPEED_API_KEY?.trim() || undefined);
  const { error } = await db.from("psi_runs").insert({
    tenant_id: job.tenant_id, site_id: job.site_id, url: job.payload.url, strategy: job.payload.strategy,
    performance: r.performance, accessibility: r.accessibility, best_practices: r.bestPractices, seo: r.seo,
    lcp_ms: r.lcpMs, fcp_ms: r.fcpMs, tbt_ms: r.tbtMs, cls: r.cls, field_data: r.fieldData,
  });
  if (error) throw new PsiError("Não consegui gravar a medição.", true);
}

async function runJob(db: SupabaseClient, job: JobRow): Promise<void> {
  try {
    if (job.type === "psi_run") await runPsiJob(db, job);
    else if (job.type === "gsc_sync") await runGsc(db, job);
    else throw new PsiError("Tipo de job desconhecido.", false);
    await db.from("jobs").update({ status: "done", finished_at: new Date().toISOString(), last_error: null }).eq("id", job.id);
  } catch (e) {
    const retryable = e instanceof PsiError || e instanceof GscError ? e.retryable : true;
    const message = e instanceof Error ? e.message : "Erro desconhecido.";
    const giveUp = !retryable || job.attempts >= MAX_ATTEMPTS;
    await db.from("jobs").update(
      giveUp
        ? { status: "failed", finished_at: new Date().toISOString(), last_error: message }
        : { status: "queued", run_after: new Date(Date.now() + 15 * 60_000 * job.attempts).toISOString(), last_error: message, locked_at: null },
    ).eq("id", job.id);
  }
}

/**
 * Executa jobs prontos. Uma medição leva de 10 a 35 s e a função tem 60 s, então só começa
 * outro job se o primeiro terminou em menos de 20 s.
 */
export async function runDueJobs(): Promise<{ ran: number }> {
  if (!isLiveConfigured()) return { ran: 0 };
  const db = system();
  const started = Date.now();
  let ran = 0;
  while (ran === 0 || Date.now() - started < 20_000) {
    const { data } = await db.rpc("claim_jobs", { n: 1 });
    const job = (data as JobRow[] | null)?.[0];
    if (!job) break;
    await runJob(db, job);
    ran++;
  }
  return { ran };
}
