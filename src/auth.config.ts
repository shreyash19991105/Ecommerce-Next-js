import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

import { ROUTES } from "@/lib/constants";
import type { UserRole } from "@/lib/auth/roles";

/**
 * Edge-safe Auth.js config. Contains only what the middleware needs: OAuth
 * providers (no DB access), the `authorized` route guard, and token/session
 * shaping. The Credentials provider + Prisma adapter live in `auth.ts` (Node),
 * because bcrypt and Prisma cannot run on the Edge runtime.
 */

// Google is only enabled when credentials are present, so local dev without
// OAuth keys still boots cleanly.
const providers = process.env.AUTH_GOOGLE_ID
  ? [
      Google({
        clientId: process.env.AUTH_GOOGLE_ID,
        clientSecret: process.env.AUTH_GOOGLE_SECRET,
        allowDangerousEmailAccountLinking: true,
      }),
    ]
  : [];

const PROTECTED_PREFIXES = ["/account", "/checkout"];
const ADMIN_PREFIX = "/admin";

export const authConfig = {
  pages: {
    signIn: ROUTES.login,
    error: ROUTES.login,
  },
  session: { strategy: "jwt" },
  providers,
  callbacks: {
    /**
     * Central route authorization, evaluated by middleware on every request.
     * Returning false triggers a redirect to the sign-in page.
     */
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const user = auth?.user;
      const role = user?.role as UserRole | undefined;

      if (pathname.startsWith(ADMIN_PREFIX)) {
        return role === "ADMIN";
      }
      if (PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))) {
        return Boolean(user);
      }
      return true;
    },
    jwt({ token, user }) {
      // On sign-in, copy id/role from the DB user into the JWT.
      if (user) {
        token.id = user.id as string;
        token.role = (user.role ?? "CUSTOMER") as UserRole;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

export default authConfig;
