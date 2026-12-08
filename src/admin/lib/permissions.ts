import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

// Qué puede hacer cada rol del CMS. La API es la fuente de verdad (need(...) en
// src/server/team.ts); la UI solo lo usa para esconder controles.
export const statements = {
	...defaultStatements, // acciones de Better Auth sobre usuarios/sesiones (equipo)
	leads: ["view", "edit", "delete"],
	content: ["view", "edit", "publish"], // sitio: SEO básico, blog, medios, datos del negocio
	seo: ["technical"], // JSON-LD propio, noindex y redirects: lo que puede romper el SEO
	team: ["manage"],
	audit: ["view"],
	analytics: ["view"], // CMS › Analytics: tráfico y conversiones del sitio
} as const;

export const ac = createAccessControl(statements);

export const roles = {
	// Nexteralab (la agencia): todo.
	admin: ac.newRole({
		...adminAc.statements,
		leads: ["view", "edit", "delete"],
		content: ["view", "edit", "publish"],
		seo: ["technical"],
		team: ["manage"],
		audit: ["view"],
		analytics: ["view"],
	}),
	// El dueño del negocio: todo su contenido y su equipo, sin el SEO técnico.
	// No puede tocar a los admins ni dar ese rol (lo frena src/server/team.ts).
	owner: ac.newRole({
		...adminAc.statements,
		leads: ["view", "edit", "delete"],
		content: ["view", "edit", "publish"],
		team: ["manage"],
		audit: ["view"],
		analytics: ["view"],
	}),
	// Personal del cliente: leads y borradores; publicar lo hace el dueño.
	editor: ac.newRole({ leads: ["view", "edit"], content: ["view", "edit"] }),
};

export type StaffRole = keyof typeof roles;
export const STAFF_ROLES = Object.keys(roles) as StaffRole[];
export const ROLE_INFO: Record<StaffRole, { label: string; description: string }> = {
	admin: { label: "Admin", description: "Agency (Nexteralab). Everything, including technical SEO: schema, noindex and redirects" },
	owner: { label: "Owner", description: "Business owner. Leads, all website content, publishing and their own team" },
	editor: { label: "Editor", description: "Staff. Works leads and writes drafts; an owner publishes them" },
};

export type Permission = { [K in keyof typeof statements]?: (typeof statements)[K][number][] };

export const isStaffRole = (role: unknown): role is StaffRole => typeof role === "string" && role in roles;

export function can(role: string | null | undefined, permission: Permission): boolean {
	return isStaffRole(role) && roles[role].authorize(permission as never).success;
}

/** Roles que `actor` puede asignar: solo un admin (la agencia) da el rol admin. Igual que src/server/team.ts. */
export const assignableRoles = (actor: string | null | undefined): StaffRole[] => STAFF_ROLES.filter((r) => r !== "admin" || actor === "admin");
