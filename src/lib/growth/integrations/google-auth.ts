import "server-only";
import { createSign } from "node:crypto";

type ServiceAccount = { client_email: string; private_key: string };

/** Lê a conta de serviço da variável de ambiente. Nunca registra nem devolve a chave privada. */
export function readServiceAccount(raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON): ServiceAccount | null {
  if (!raw?.trim()) return null;
  try {
    const j = JSON.parse(raw);
    if (typeof j.client_email === "string" && typeof j.private_key === "string") {
      return { client_email: j.client_email, private_key: j.private_key.replace(/\\n/g, "\n") };
    }
  } catch {
    /* JSON inválido */
  }
  return null;
}

const b64url = (v: Buffer | string) => Buffer.from(v).toString("base64url");

/** Monta o JWT (RS256) que o Google troca por um token de acesso. */
export function signJwt(sa: ServiceAccount, scope: string, now = Math.floor(Date.now() / 1000)): string {
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64url(JSON.stringify({ iss: sa.client_email, scope, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const sig = createSign("RSA-SHA256").update(`${head}.${body}`).sign(sa.private_key);
  return `${head}.${body}.${b64url(sig)}`;
}

let cache: { token: string; exp: number; scope: string } | null = null;

export async function getAccessToken(scope: string, fetchImpl: typeof fetch = fetch): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cache && cache.scope === scope && cache.exp - 60 > now) return cache.token;
  const sa = readServiceAccount();
  if (!sa) throw new Error("Conta de serviço do Google não configurada (GOOGLE_SERVICE_ACCOUNT_JSON).");
  const res = await fetchImpl("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signJwt(sa, scope, now) }),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`O Google recusou a conta de serviço (${res.status}).`);
  const j = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!j.access_token) throw new Error("Resposta do Google sem token de acesso.");
  cache = { token: j.access_token, exp: now + (j.expires_in ?? 3600), scope };
  return j.access_token;
}
