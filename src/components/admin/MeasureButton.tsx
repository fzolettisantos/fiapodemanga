"use client";

import { useActionState } from "react";
import { measureNow, type MeasureState } from "@/app/(comercial)/admin/(painel)/growth/[tenant]/actions";

export function MeasureButton({ tenant, site }: { tenant: string; site: string }) {
  const [state, action, pending] = useActionState<MeasureState, FormData>(measureNow, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="tenant" value={tenant} />
      <input type="hidden" name="site" value={site} />
      <button type="submit" disabled={pending} className="rounded-full border border-line-strong px-4 py-2 text-sm text-heading disabled:opacity-60">
        {pending ? "Medindo… (pode levar até 1 minuto)" : "Medir agora"}
      </button>
      <span role="status" className="text-sm text-muted">{state?.message}</span>
    </form>
  );
}
