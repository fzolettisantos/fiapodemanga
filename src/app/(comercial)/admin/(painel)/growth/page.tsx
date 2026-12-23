import Link from "next/link";
import { redirect } from "next/navigation";
import { listMyTenants } from "@/lib/growth/tenancy/repo";
import { roleLabel } from "@/lib/growth/tenancy/roles";
import { Badge, Empty, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Growth" };

export default async function GrowthHome() {
  const tenants = await listMyTenants();
  const only = tenants.length === 1 ? tenants[0] : undefined;
  if (only) redirect(`/admin/growth/${only.tenant.slug}`);
  return (
    <>
      <PageTitle eyebrow="Fiapo Growth" title="Escolha o cliente" />
      {tenants.length === 0 ? (
        <Empty>
          Sua conta ainda não tem acesso a nenhum cliente. Peça para ser adicionada (veja <code>supabase/seed-growth.sql</code>).
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {tenants.map(({ tenant, role }) => (
            <li key={tenant.id} className="rounded-sm border border-line p-5">
              <Link href={`/admin/growth/${tenant.slug}`} className="link-underline text-lg font-medium text-heading">
                {tenant.name}
              </Link>
              <p className="mt-3"><Badge>{roleLabel[role]}</Badge></p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
