export type TenantRole = "owner" | "editor" | "viewer";

export type Tenant = { id: string; slug: string; name: string };
export type Site = { id: string; tenantId: string; domain: string; locale: string; gscProperty?: string; ga4PropertyId?: string };

/** Acesso do usuário logado a um tenant. `demo` = dados de demonstração (sem Supabase). */
export type TenantAccess = { tenant: Tenant; role: TenantRole; demo: boolean };
