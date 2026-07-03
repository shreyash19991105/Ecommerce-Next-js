import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { prisma } from "@/lib/prisma";

/** How long email-verification and password-reset links stay valid. */
const VERIFICATION_TTL_MS = 1000 * 60 * 60 * 24; // 24h
const PASSWORD_RESET_TTL_MS = 1000 * 60 * 60; // 1h

/** A URL-safe random token (raw value sent to the user). */
function randomToken(): string {
  return randomBytes(32).toString("hex");
}

/** SHA-256 so we never store the raw reset token at rest. */
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Create (or replace) an email-verification token for an identifier (email).
 * The raw token is returned to be embedded in the verification link.
 */
export async function createEmailVerificationToken(identifier: string): Promise<string> {
  const token = randomToken();
  const expires = new Date(Date.now() + VERIFICATION_TTL_MS);

  await prisma.verificationToken.deleteMany({ where: { identifier } });
  await prisma.verificationToken.create({ data: { identifier, token, expires } });

  return token;
}

/** Consume a verification token, returning the identifier if valid. */
export async function useEmailVerificationToken(token: string): Promise<string | null> {
  const record = await prisma.verificationToken.findUnique({ where: { token } });
  if (!record) return null;

  await prisma.verificationToken.delete({ where: { token } }).catch(() => {});
  if (record.expires < new Date()) return null;

  return record.identifier;
}

/**
 * Create a password-reset token for a user. Stores only the hash; returns the
 * raw token for the reset link.
 */
export async function createPasswordResetToken(userId: string): Promise<string> {
  const token = randomToken();
  const expires = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

  await prisma.passwordResetToken.deleteMany({ where: { userId } });
  await prisma.passwordResetToken.create({
    data: { userId, token: hashToken(token), expires },
  });

  return token;
}

/** Validate a raw reset token, returning the userId if valid (does not consume). */
export async function verifyPasswordResetToken(token: string): Promise<string | null> {
  const record = await prisma.passwordResetToken.findUnique({
    where: { token: hashToken(token) },
  });
  if (!record) return null;
  if (record.expires < new Date()) return null;
  return record.userId;
}

/** Delete all reset tokens for a user (after a successful reset). */
export async function consumePasswordResetTokens(userId: string): Promise<void> {
  await prisma.passwordResetToken.deleteMany({ where: { userId } });
}
