import { getAccessToken } from "./google-auth";

export type GscRow = { date: string; query: string; page: string; clicks: number; impressions: number; ctr: number; position: number };

export class GscError extends Error {
  constructor(message: string, readonly retryable: boolean) {
    super(message);
  }
}

/** Propriedade válida: `sc-domain:exemplo.com.br` ou URL `https://…/`. */
export function isValidGscProperty(v: string): boolean {
  return /^sc-domain:[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(v) || /^https:\/\/[a-z0-9.-]+(\/[^\s]*)?\/$/.test(v);
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

/**
 * Janela a sincronizar. O Search Console atrasa 2–3 dias, então termina 2 dias atrás.
 * Primeira vez: 90 dias. Depois: 7 dias (reprocessa os dias recentes, que ainda se ajustam).
 */
export function syncWindow(hasData: boolean, today = new Date()): { startDate: string; endDate: string } {
  const end = addDays(today, -2);
  return { startDate: iso(addDays(end, hasData ? -6 : -89)), endDate: iso(end) };
}

type ApiRow = { keys?: string[]; clicks?: number; impressions?: number; ctr?: number; position?: number };

export function mapRows(rows: ApiRow[]): GscRow[] {
  return rows.flatMap((r) => {
    const [date, query, page] = r.keys ?? [];
    if (!date || query === undefined || !page) return [];
    return [{ date, query, page, clicks: r.clicks ?? 0, impressions: r.impressions ?? 0, ctr: r.ctr ?? 0, position: r.position ?? 0 }];
  });
}

const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const PAGE = 25_000;
const MAX_ROWS = 100_000;

/** Busca as linhas (data, consulta, página) da janela, paginando. Leitura apenas. */
export async function fetchGsc(property: string, startDate: string, endDate: string, fetchImpl: typeof fetch = fetch): Promise<GscRow[]> {
  const token = await getAccessToken(SCOPE, fetchImpl);
  const out: GscRow[] = [];
  for (let startRow = 0; startRow < MAX_ROWS; startRow += PAGE) {
    const res = await fetchImpl(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/searchAnalytics/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ startDate, endDate, dimensions: ["date", "query", "page"], rowLimit: PAGE, startRow, dataState: "final" }),
      signal: AbortSignal.timeout(40_000),
      cache: "no-store",
    }).catch(() => {
      throw new GscError("Sem resposta do Search Console (tempo esgotado ou rede).", true);
    });
    if (res.status === 403) throw new GscError("Sem permissão no Search Console: adicione o e-mail da conta de serviço como usuário da propriedade.", false);
    if (res.status === 404) throw new GscError("Propriedade não encontrada no Search Console. Confira o nome cadastrado.", false);
    if (res.status === 429 || res.status >= 500) throw new GscError(`Search Console indisponível ou com limite de uso (${res.status}).`, true);
    if (!res.ok) throw new GscError(`Search Console recusou a consulta (${res.status}).`, false);
    const rows = mapRows(((await res.json()) as { rows?: ApiRow[] }).rows ?? []);
    out.push(...rows);
    if (rows.length < PAGE) break;
  }
  return out;
}
