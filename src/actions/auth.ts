"use server";

import { AuthError } from "next-auth";

import { auth, signIn, signOut } from "@/auth";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/features/auth/schemas";
import { ROUTES } from "@/lib/constants";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/lib/mail";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import {
  consumePasswordResetTokens,
  createEmailVerificationToken,
  createPasswordResetToken,
  useEmailVerificationToken,
  verifyPasswordResetToken,
} from "@/lib/tokens";
import type { ActionResult } from "@/types";

/** Turn a ZodError into the shared fieldErrors shape. */
function fieldErrorsFrom(error: { flatten: () => { fieldErrors: Record<string, string[]> } }) {
  return error.flatten().fieldErrors as Record<string, string[]>;
}

// ---------------------------------------------------------------------------
// Register
// ---------------------------------------------------------------------------
export async function registerAction(input: unknown): Promise<ActionResult<{ email: string }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Please fix the errors below.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, error: "An account with this email already exists." };
  }

  const passwordHash = await hashPassword(password);

  // Create the user together with their cart and wishlist.
  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "CUSTOMER",
      cart: { create: {} },
      wishlist: { create: {} },
    },
  });

  const token = await createEmailVerificationToken(email);
  await sendVerificationEmail(email, token);

  return { success: true, data: { email } };
}

// ---------------------------------------------------------------------------
// Login (credentials)
// ---------------------------------------------------------------------------
export async function loginAction(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid email or password.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  try {
    await signIn("credentials", { ...parsed.data, redirect: false });
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof AuthError) {
      const code = (error as AuthError & { code?: string }).code;
      if (code === "email_not_verified") {
        return {
          success: false,
          error: "Please verify your email before signing in. Check your inbox for the link.",
        };
      }
      return { success: false, error: "Invalid email or password." };
    }
    throw error; // let Next.js handle redirects/other errors
  }
}

// ---------------------------------------------------------------------------
// Logout
// ---------------------------------------------------------------------------
export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: ROUTES.home });
}

// ---------------------------------------------------------------------------
// Email verification
// ---------------------------------------------------------------------------
export async function verifyEmailAction(token: string): Promise<ActionResult> {
  const identifier = await useEmailVerificationToken(token);
  if (!identifier) {
    return { success: false, error: "This verification link is invalid or has expired." };
  }

  await prisma.user.update({
    where: { email: identifier },
    data: { emailVerified: new Date() },
  });

  return { success: true, data: undefined };
}

/** Re-send a verification email for the current or provided address. */
export async function resendVerificationAction(email: string): Promise<ActionResult> {
  const user = await prisma.user.findUnique({ where: { email } });
  // Always succeed to avoid leaking which emails are registered.
  if (user && !user.emailVerified) {
    const token = await createEmailVerificationToken(email);
    await sendVerificationEmail(email, token);
  }
  return { success: true, data: undefined };
}

// ---------------------------------------------------------------------------
// Forgot / reset password
// ---------------------------------------------------------------------------
export async function forgotPasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Enter a valid email address.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user) {
    const token = await createPasswordResetToken(user.id);
    await sendPasswordResetEmail(user.email, token);
  }

  // Uniform response — never reveal whether the email exists.
  return { success: true, data: undefined };
}

export async function resetPasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Please fix the errors below.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const userId = await verifyPasswordResetToken(parsed.data.token);
  if (!userId) {
    return { success: false, error: "This reset link is invalid or has expired." };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  await consumePasswordResetTokens(userId);

  return { success: true, data: undefined };
}

/** Convenience wrapper exposing the current session user to client callers. */
export async function getSessionUserAction() {
  const session = await auth();
  return session?.user ?? null;
}
