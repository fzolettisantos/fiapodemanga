import { notFound } from "next/navigation";
import { getTenantAccess, listSites } from "@/lib/growth/tenancy/repo";
import { roleLabel } from "@/lib/growth/tenancy/roles";
import { Badge, Empty, PageTitle, Stat } from "@/components/admin/ui";

export const metadata = { title: "Growth — visão geral" };

export default async function TenantOverview({ params }: { params: Promise<{ tenant: string }> }) {
  const { tenant: slug } = await params;
  const access = await getTenantAccess(slug);
  if (!access) notFound();
  const sites = await listSites(access);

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
          <Stat label="Performance (PageSpeed)" value="—" hint="Sem dados: nenhuma medição feita." />
        </div>
        <p className="mt-6 text-sm text-muted">
          As integrações chegam na próxima fase. Enquanto isso, nada aqui é número real nem fictício.
        </p>
      </section>
    </>
  );
}
