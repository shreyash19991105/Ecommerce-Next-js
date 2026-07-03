import "server-only";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { ROUTES } from "@/lib/constants";
import { isAdmin } from "@/lib/auth/roles";

/** The authenticated user (id/role/name/email) or null. Safe in any RSC. */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

/** Require a signed-in user; redirects to login (with callback) otherwise. */
export async function requireUser(callbackUrl?: string) {
  const user = await getCurrentUser();
  if (!user) {
    const target = callbackUrl
      ? `${ROUTES.login}?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : ROUTES.login;
    redirect(target);
  }
  return user;
}

/** Require an admin; sends non-admins home, anonymous users to login. */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect(ROUTES.login);
  if (!isAdmin(user.role)) redirect(ROUTES.home);
  return user;
}
