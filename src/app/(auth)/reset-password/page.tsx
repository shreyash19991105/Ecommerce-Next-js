import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUTES } from "@/lib/constants";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import type { PageProps } from "@/types";

export const metadata: Metadata = { title: "Reset password" };

export default async function ResetPasswordPage({
  searchParams,
}: PageProps<Record<string, never>, { token?: string }>) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Invalid link</CardTitle>
          <CardDescription>This password reset link is missing or malformed.</CardDescription>
        </CardHeader>
        <div className="p-6 pt-0">
          <Button asChild className="w-full">
            <Link href={ROUTES.forgotPassword}>Request a new link</Link>
          </Button>
        </div>
      </Card>
    );
  }

  return <ResetPasswordForm token={token} />;
}
