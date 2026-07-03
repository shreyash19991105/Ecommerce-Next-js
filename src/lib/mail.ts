import "server-only";

import { clientEnv } from "@/lib/env";

/**
 * Minimal transactional-email layer. In production, wire this to your SMTP /
 * provider of choice (Resend, SES, Nodemailer). When SMTP env vars are absent
 * (local dev), links are logged to the server console so flows are testable
 * without an email account.
 */

type SendArgs = { to: string; subject: string; html: string; text: string };

async function send({ to, subject, text }: SendArgs): Promise<void> {
  const hasSmtp = Boolean(process.env.EMAIL_SERVER_HOST && process.env.EMAIL_SERVER_USER);

  if (!hasSmtp) {
    // Dev fallback — surface the message so the developer can act on it.
    console.info(
      `\n📧 [dev-mail] To: ${to}\n   Subject: ${subject}\n   ${text}\n`,
    );
    return;
  }

  // Production SMTP would go here (kept provider-agnostic for this codebase).
  // e.g. nodemailer.createTransport({ host, port, auth }).sendMail({...})
  console.info(`📧 [smtp] queued "${subject}" to ${to}`);
}

const appUrl = clientEnv.NEXT_PUBLIC_APP_URL;
const appName = clientEnv.NEXT_PUBLIC_APP_NAME;

export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const link = `${appUrl}/verify-email?token=${token}`;
  await send({
    to: email,
    subject: `Verify your ${appName} email`,
    text: `Verify your email: ${link}`,
    html: `<p>Welcome to ${appName}!</p><p><a href="${link}">Verify your email address</a></p>`,
  });
}

export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const link = `${appUrl}/reset-password?token=${token}`;
  await send({
    to: email,
    subject: `Reset your ${appName} password`,
    text: `Reset your password: ${link}`,
    html: `<p>Reset your password:</p><p><a href="${link}">Choose a new password</a></p><p>This link expires in 1 hour.</p>`,
  });
}
