"use client";

import { useActionState } from "react";
import { saveGscProperty, type GscState } from "@/app/(comercial)/admin/(painel)/growth/[tenant]/gsc-actions";

export function GscForm({ tenant, site, current }: { tenant: string; site: string; current?: string }) {
  const [state, action, pending] = useActionState<GscState, FormData>(saveGscProperty, null);
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="tenant" value={tenant} />
      <input type="hidden" name="site" value={site} />
      <label className="text-sm text-muted">
        Propriedade do Search Console
        <input
          name="property" defaultValue={current} placeholder="sc-domain:exemplo.com.br" spellCheck={false}
          className="mt-1 block w-72 rounded-sm border border-line-strong bg-transparent px-3 py-2 text-heading"
        />
      </label>
      <button type="submit" disabled={pending} className="rounded-full border border-line-strong px-4 py-2 text-sm text-heading disabled:opacity-60">
        {pending ? "Sincronizando…" : current ? "Salvar e sincronizar" : "Conectar"}
      </button>
      <span role="status" className="text-sm text-muted">{state?.message}</span>
    </form>
  );
}
