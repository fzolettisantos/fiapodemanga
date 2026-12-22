import { generateKeyPairSync, createVerify } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { fetchGsc, GscError, isValidGscProperty, mapRows, syncWindow } from "@/lib/growth/integrations/gsc";
import { readServiceAccount, signJwt } from "@/lib/growth/integrations/google-auth";

describe("Search Console", () => {
  it("valida o formato da propriedade", () => {
    expect(isValidGscProperty("sc-domain:fiapodemanga.com.br")).toBe(true);
    expect(isValidGscProperty("https://www.fiapodemanga.com.br/")).toBe(true);
    expect(isValidGscProperty("https://www.fiapodemanga.com.br")).toBe(false);
    expect(isValidGscProperty("fiapodemanga.com.br")).toBe(false);
    expect(isValidGscProperty("sc-domain:x.com/../a")).toBe(false);
  });
  it("janela: 90 dias na primeira vez, 7 depois, sempre terminando 2 dias atrás", () => {
    const today = new Date("2026-12-22T12:00:00Z");
    expect(syncWindow(false, today)).toEqual({ startDate: "2026-09-22", endDate: "2026-12-20" });
    expect(syncWindow(true, today)).toEqual({ startDate: "2026-12-14", endDate: "2026-12-20" });
  });
  it("mapeia linhas e descarta as incompletas", () => {
    expect(mapRows([{ keys: ["2026-12-01", "site para mei", "https://x/"], clicks: 3, impressions: 40, ctr: 0.075, position: 8.2 }, { keys: ["2026-12-01"] }, {}])).toEqual([
      { date: "2026-12-01", query: "site para mei", page: "https://x/", clicks: 3, impressions: 40, ctr: 0.075, position: 8.2 },
    ]);
  });
  it("erros: 403 e 404 não repetem; 429 repete", async () => {
    const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    process.env.GOOGLE_SERVICE_ACCOUNT_JSON = JSON.stringify({ client_email: "a@b.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) });
    const make = (status: number) => vi.fn(async (url: string | URL | Request) =>
      String(url).includes("oauth2") ? new Response(JSON.stringify({ access_token: "t", expires_in: 3600 })) : new Response("{}", { status })) as unknown as typeof fetch;
    await expect(fetchGsc("sc-domain:x.com", "2026-12-01", "2026-12-02", make(403))).rejects.toMatchObject({ retryable: false });
    await expect(fetchGsc("sc-domain:x.com", "2026-12-01", "2026-12-02", make(404))).rejects.toBeInstanceOf(GscError);
    await expect(fetchGsc("sc-domain:x.com", "2026-12-01", "2026-12-02", make(429))).rejects.toMatchObject({ retryable: true });
  });
});

describe("conta de serviço do Google", () => {
  it("assina um JWT RS256 verificável e sem vazar a chave", () => {
    const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const sa = { client_email: "a@b.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) as string };
    const jwt = signJwt(sa, "scope-x", 1_000_000);
    const [h, p, sig] = jwt.split(".") as [string, string, string];
    expect(JSON.parse(Buffer.from(p, "base64url").toString())).toMatchObject({ iss: sa.client_email, scope: "scope-x", exp: 1_003_600 });
    expect(createVerify("RSA-SHA256").update(`${h}.${p}`).verify(publicKey, Buffer.from(sig, "base64url"))).toBe(true);
    expect(jwt).not.toContain("PRIVATE KEY");
  });
  it("aceita \\n escapado na chave e rejeita JSON inválido", () => {
    expect(readServiceAccount("{")).toBeNull();
    expect(readServiceAccount("")).toBeNull();
    expect(readServiceAccount(JSON.stringify({ client_email: "a", private_key: "x\\ny" }))?.private_key).toBe("x\ny");
  });
});
