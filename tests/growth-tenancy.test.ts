import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { canManage, canWrite, isTenantRole } from "@/lib/growth/tenancy/roles";

describe("papéis do Growth", () => {
  it("só dono e editor escrevem; só dono gerencia", () => {
    expect(canWrite("viewer")).toBe(false);
    expect(canWrite("editor")).toBe(true);
    expect(canWrite("owner")).toBe(true);
    expect(canManage("editor")).toBe(false);
    expect(canManage("owner")).toBe(true);
  });
  it("rejeita papéis desconhecidos", () => {
    expect(isTenantRole("admin")).toBe(false);
    expect(isTenantRole(undefined)).toBe(false);
    expect(isTenantRole("viewer")).toBe(true);
  });
});

describe("migration do Growth", () => {
  const sql = readFileSync("supabase/migrations/0001_growth_tenancy.sql", "utf8");
  it("liga RLS em todas as tabelas criadas", () => {
    const tables = [...sql.matchAll(/create table if not exists (\w+)/g)].map((m) => m[1]);
    expect(tables.length).toBeGreaterThan(0);
    for (const t of tables) expect(sql).toContain(`alter table ${t} enable row level security`);
  });
  it("não cria política de escrita pública em tenants e membros", () => {
    expect(sql).not.toMatch(/on tenants for (insert|update|delete)/);
    expect(sql).not.toMatch(/on tenant_members for (insert|update|delete)/);
  });
});

describe("o código do Growth não usa a chave service_role", () => {
  it("repo de tenancy usa só a sessão da pessoa", () => {
    expect(readFileSync("src/lib/growth/tenancy/repo.ts", "utf8")).not.toMatch(/serviceKey|service_role/);
  });
});
