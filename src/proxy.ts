import NextAuth from "next-auth";

import { authConfig } from "@/auth.config";

// Next.js 16 renamed the "middleware" convention to "proxy". This runs on the
// Edge runtime, so it uses the DB-free `authConfig`; the `authorized` callback
// performs route protection (see auth.config.ts).
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  // Run on everything except static assets, images, and the auth API itself.
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)$).*)",
  ],
};
