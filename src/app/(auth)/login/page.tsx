import { getServerSession } from "@/features/auth/admin-session";
import SignInForm from "@/features/auth/components/sign-in-form";
import { redirect } from "next/navigation";
import type { Route } from "next";

function safeCallbackUrl(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getServerSession();
  const params = await searchParams;
  const callbackUrl =
    safeCallbackUrl(params.callbackURL) ??
    safeCallbackUrl(params.callbackUrl) ??
    safeCallbackUrl(params.redirectTo) ??
    "/dashboard";

  if (session?.user) redirect(callbackUrl as Route);

  return <SignInForm callbackUrl={callbackUrl} />;
}
