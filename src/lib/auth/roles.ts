/**
 * Edge-safe role definitions. Kept free of Prisma imports so this module can be
 * used inside middleware (Edge runtime) as well as Node server code.
 */
export type UserRole = "CUSTOMER" | "ADMIN";

export const USER_ROLES = {
  CUSTOMER: "CUSTOMER",
  ADMIN: "ADMIN",
} as const satisfies Record<UserRole, UserRole>;

export function isAdmin(role?: UserRole | null): boolean {
  return role === USER_ROLES.ADMIN;
}
