import type { TenantRole } from "./types";

const rank: Record<TenantRole, number> = { viewer: 1, editor: 2, owner: 3 };

export const roleLabel: Record<TenantRole, string> = { owner: "Dono", editor: "Editor", viewer: "Leitura" };

/** Quem pode alterar dados do tenant (sites, experimentos…). Espelha as políticas RLS. */
export const canWrite = (role: TenantRole) => rank[role] >= rank.editor;
/** Quem pode gerenciar membros e remover sites. */
export const canManage = (role: TenantRole) => role === "owner";

export function isTenantRole(value: unknown): value is TenantRole {
  return value === "owner" || value === "editor" || value === "viewer";
}
