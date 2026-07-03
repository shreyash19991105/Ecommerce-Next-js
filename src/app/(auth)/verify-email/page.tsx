import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";

import { verifyEmailAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUTES } from "@/lib/constants";
import type { PageProps } from "@/types";

export const metadata: Metadata = { title: "Verify email" };

export default async function VerifyEmailPage({
  searchParams,
}: PageProps<Record<string, never>, { token?: string }>) {
  const { token } = await searchParams;
  const result = token
    ? await verifyEmailAction(token)
    : { success: false as const, error: "Missing verification token." };

  const ok = result.success;

  return (
    <Card>
      <CardHeader className="items-center text-center">
        {ok ? (
          <CheckCircle2 className="size-12 text-success" />
        ) : (
          <XCircle className="size-12 text-destructive" />
        )}
        <CardTitle className="text-2xl">
          {ok ? "Email verified" : "Verification failed"}
        </CardTitle>
        <CardDescription>
          {ok
            ? "Your email is confirmed. You can now sign in to your account."
            : result.error}
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href={ok ? ROUTES.login : ROUTES.forgotPassword}>
            {ok ? "Sign in" : "Back"}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
