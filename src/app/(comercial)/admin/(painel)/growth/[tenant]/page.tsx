import { notFound } from "next/navigation";
import { getTenantAccess, lastJobError, latestPsi, listSites } from "@/lib/growth/tenancy/repo";
import { canWrite, roleLabel } from "@/lib/growth/tenancy/roles";
import { Badge, Empty, PageTitle, Stat, Table, td, dateBR } from "@/components/admin/ui";
import { MeasureButton } from "@/components/admin/MeasureButton";

export const maxDuration = 60;

export const metadata = { title: "Growth — visão geral" };

export default async function TenantOverview({ params }: { params: Promise<{ tenant: string }> }) {
  const { tenant: slug } = await params;
  const access = await getTenantAccess(slug);
  if (!access) notFound();
  const [sites, psi, jobError] = await Promise.all([listSites(access), latestPsi(access), lastJobError(access)]);
  const best = psi.find((r) => r.strategy === "mobile");

  return (
    <>
      <PageTitle eyebrow="Fiapo Growth" title={access.tenant.name}>
        <Badge>{roleLabel[access.role]}</Badge>
      </PageTitle>
      {access.demo ? (
        <p role="note" className="mb-8 rounded-sm border-2 border-[#b7791f] px-4 py-3 text-sm">
          <strong className="text-heading">Dados de demonstração.</strong> Nenhuma métrica é real. Conecte o Supabase para usar de verdade.
        </p>
      ) : null}

      <section aria-labelledby="sites" className="mb-12">
        <h2 id="sites" className="type-subheading mb-4">Sites</h2>
        {sites.length === 0 ? (
          <Empty>Nenhum site cadastrado neste cliente.</Empty>
        ) : (
          <ul className="divide-y divide-line rounded-sm border border-line">
            {sites.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <span className="font-medium text-heading">{s.domain}</span>
                <span className="text-sm text-muted">
                  Search Console: {s.gscProperty ? "configurado" : "não conectado"} · GA4: {s.ga4PropertyId ? "configurado" : "não conectado"}
                </span>
                {canWrite(access.role) && !access.demo ? <MeasureButton tenant={access.tenant.slug} site={s.id} /> : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="metricas">
        <h2 id="metricas" className="type-subheading mb-4">Métricas</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Cliques (Search Console)" value="—" hint="Sem dados: integração ainda não conectada." />
          <Stat label="Sessões (GA4)" value="—" hint="Sem dados: integração ainda não conectada." />
          <Stat label="Performance (PageSpeed, celular)" value={best?.performance ?? "—"} hint={best ? `Medido em ${dateBR(best.fetchedAt)}` : "Sem dados: nenhuma medição feita."} />
        </div>
        {jobError && psi.length === 0 ? (
          <p role="note" className="mt-4 rounded-sm border border-[#b7791f] px-4 py-3 text-sm">Última tentativa de medição: {jobError}</p>
        ) : null}
        {psi.length > 0 ? (
          <div className="mt-8">
            <h3 className="mb-3 text-sm font-medium text-heading">PageSpeed — última medição</h3>
            <Table head={["Site", "Dispositivo", "Performance", "Acessibilidade", "Boas práticas", "SEO", "LCP", "CLS", "Medido em"]} caption="Últimas medições do PageSpeed">
              {psi.map((r) => (
                <tr key={`${r.siteId}-${r.strategy}`}>
                  <td className={td}>{sites.find((s) => s.id === r.siteId)?.domain ?? "—"}</td>
                  <td className={td}>{r.strategy === "mobile" ? "Celular" : "Computador"}</td>
                  <td className={td}>{r.performance ?? "—"}</td>
                  <td className={td}>{r.accessibility ?? "—"}</td>
                  <td className={td}>{r.bestPractices ?? "—"}</td>
                  <td className={td}>{r.seo ?? "—"}</td>
                  <td className={td}>{r.lcpMs === null ? "—" : `${(r.lcpMs / 1000).toFixed(1)} s`}</td>
                  <td className={td}>{r.cls ?? "—"}</td>
                  <td className={td}>{dateBR(r.fetchedAt)}</td>
                </tr>
              ))}
            </Table>
          </div>
        ) : null}
        <p className="mt-6 text-sm text-muted">Search Console e GA4 chegam na próxima etapa. Os números acima vêm só de medições reais.</p>
      </section>
    </>
  );
}
