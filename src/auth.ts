import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { authConfig } from "@/auth.config";
import type { UserRole } from "@/lib/auth/roles";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/features/auth/schemas";

/** Thrown when credentials are wrong — surfaced as a friendly message. */
class InvalidCredentials extends CredentialsSignin {
  code = "invalid_credentials";
}
class EmailNotVerified extends CredentialsSignin {
  code = "email_not_verified";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
    ...authConfig.providers,
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) throw new InvalidCredentials();

        const { email, password } = parsed.data;
        const user = await prisma.user.findUnique({ where: { email } });

        // Reject unknown users and OAuth-only users (no password) uniformly.
        if (!user?.passwordHash) throw new InvalidCredentials();

        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) throw new InvalidCredentials();

        if (!user.emailVerified) throw new EmailNotVerified();

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role as UserRole,
        };
      },
    }),
  ],
  events: {
    /** Ensure every new user gets a cart + wishlist and OAuth users are verified. */
    async createUser({ user }) {
      if (!user.id) return;
      await prisma.$transaction([
        prisma.cart.create({ data: { userId: user.id } }),
        prisma.wishlist.create({ data: { userId: user.id } }),
      ]);
    },
    async linkAccount({ user }) {
      // OAuth sign-in implies a verified email.
      if (user.id) {
        await prisma.user.update({
          where: { id: user.id },
          data: { emailVerified: new Date() },
        });
      }
    },
  },
});
