import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { ROUTES } from "@/lib/constants";
import { getCurrentUser } from "@/lib/session";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect(ROUTES.account);
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
