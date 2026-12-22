export type PsiStrategy = "mobile" | "desktop";

export type PsiResult = {
  performance: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  seo: number | null;
  lcpMs: number | null;
  fcpMs: number | null;
  tbtMs: number | null;
  cls: number | null;
  fieldData: unknown | null;
};

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const score = (cat: Json | undefined): number | null =>
  typeof cat?.score === "number" ? Math.round(cat.score * 100) : null;
const ms = (audit: Json | undefined): number | null =>
  typeof audit?.numericValue === "number" ? Math.round(audit.numericValue) : null;

/** Converte a resposta do PageSpeed Insights v5 no que guardamos. Não inventa: ausente vira null. */
export function parsePsi(json: Json): PsiResult {
  const lh = json?.lighthouseResult ?? {};
  const cats = lh.categories ?? {};
  const audits = lh.audits ?? {};
  const cls = audits["cumulative-layout-shift"]?.numericValue;
  return {
    performance: score(cats.performance),
    accessibility: score(cats.accessibility),
    bestPractices: score(cats["best-practices"]),
    seo: score(cats.seo),
    lcpMs: ms(audits["largest-contentful-paint"]),
    fcpMs: ms(audits["first-contentful-paint"]),
    tbtMs: ms(audits["total-blocking-time"]),
    cls: typeof cls === "number" ? Math.round(cls * 1000) / 1000 : null,
    fieldData: json?.loadingExperience?.metrics ? json.loadingExperience : null,
  };
}

export class PsiError extends Error {
  constructor(message: string, readonly retryable: boolean) {
    super(message);
  }
}

/** Chama a API. A chave é opcional (sem ela vale a cota compartilhada, que pode dar 429). Só no servidor. */
export async function runPsi(url: string, strategy: PsiStrategy, apiKey?: string, fetchImpl: typeof fetch = fetch): Promise<PsiResult> {
  const params = new URLSearchParams({ url, strategy });
  for (const c of ["performance", "accessibility", "best-practices", "seo"]) params.append("category", c);
  if (apiKey) params.set("key", apiKey);
  let res: Response;
  try {
    res = await fetchImpl(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`, {
      signal: AbortSignal.timeout(50_000),
      cache: "no-store",
    });
  } catch {
    throw new PsiError("Sem resposta do PageSpeed (tempo esgotado ou rede).", true);
  }
  if (res.status === 429) throw new PsiError("Limite de uso do PageSpeed atingido. Configure PAGESPEED_API_KEY ou tente mais tarde.", true);
  if (res.status >= 500) throw new PsiError(`PageSpeed indisponível (${res.status}).`, true);
  if (!res.ok) throw new PsiError(`PageSpeed recusou a consulta (${res.status}).`, false);
  return parsePsi(await res.json());
}
