import { describe, expect, it, vi } from "vitest";
import { parsePsi, PsiError, runPsi } from "@/lib/growth/integrations/psi";

const sample = {
  lighthouseResult: {
    categories: { performance: { score: 0.93 }, accessibility: { score: 1 }, "best-practices": { score: 0.96 }, seo: { score: 0.9 } },
    audits: {
      "largest-contentful-paint": { numericValue: 1834.4 },
      "first-contentful-paint": { numericValue: 900.2 },
      "total-blocking-time": { numericValue: 120 },
      "cumulative-layout-shift": { numericValue: 0.01234 },
    },
  },
  loadingExperience: { metrics: { LARGEST_CONTENTFUL_PAINT_MS: { percentile: 2000 } } },
};

describe("PageSpeed", () => {
  it("converte a resposta em notas de 0 a 100 e tempos em ms", () => {
    expect(parsePsi(sample)).toMatchObject({ performance: 93, accessibility: 100, bestPractices: 96, seo: 90, lcpMs: 1834, fcpMs: 900, tbtMs: 120, cls: 0.012 });
  });
  it("não inventa valores ausentes", () => {
    expect(parsePsi({})).toEqual({ performance: null, accessibility: null, bestPractices: null, seo: null, lcpMs: null, fcpMs: null, tbtMs: null, cls: null, fieldData: null });
  });
  it("429 vira erro que pode ser repetido; 400 não", async () => {
    const f429 = vi.fn(async () => new Response("", { status: 429 })) as unknown as typeof fetch;
    await expect(runPsi("https://x.com/", "mobile", undefined, f429)).rejects.toMatchObject({ retryable: true });
    const f400 = vi.fn(async () => new Response("", { status: 400 })) as unknown as typeof fetch;
    await expect(runPsi("https://x.com/", "mobile", undefined, f400)).rejects.toBeInstanceOf(PsiError);
  });
  it("manda a chave só quando existe", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify(sample), { status: 200 })) as unknown as typeof fetch;
    await runPsi("https://x.com/", "desktop", "abc", f);
    await runPsi("https://x.com/", "desktop", undefined, f);
    const calls = (f as unknown as ReturnType<typeof vi.fn>).mock.calls.map((c) => String(c[0]));
    expect(calls[0]).toContain("key=abc");
    expect(calls[1]).not.toContain("key=");
  });
});

vi.mock("server-only", () => ({}));

describe("rota agendada", () => {
  it("fica fechada sem segredo forte e rejeita token errado", async () => {
    const { POST } = await import("@/app/api/growth/jobs/run/route");
    const { NextRequest } = await import("next/server");
    const req = (auth?: string) => new NextRequest("http://localhost/api/growth/jobs/run", { method: "POST", headers: auth ? { authorization: auth } : {} });
    delete process.env.CRON_SECRET;
    expect((await POST(req("Bearer qualquer"))).status).toBe(401);
    process.env.CRON_SECRET = "x".repeat(32);
    expect((await POST(req())).status).toBe(401);
    expect((await POST(req("Bearer " + "y".repeat(32)))).status).toBe(401);
  });
});
