import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { enqueueDueSites, runDueJobs } from "@/lib/growth/jobs/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || secret.length < 24) return false; // sem segredo forte configurado, a rota fica fechada
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Chamada pelo Supabase Cron: enfileira as medições do dia e executa jobs prontos. */
export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ ok: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const queued = await enqueueDueSites();
  const { ran } = await runDueJobs();
  return NextResponse.json({ ok: true, queued, ran }, { headers: { "Cache-Control": "no-store" } });
}
