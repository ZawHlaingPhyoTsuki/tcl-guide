import { getServerSession } from "@/features/auth/admin-session";
import { redirect } from "next/navigation";
import { ConsentForm } from "./consent-form";

export default async function OAuthConsentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getServerSession();
  const params = await searchParams;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (typeof v === "string") qs.set(k, v);
  }
  if (!session?.user) {
    const consentPath = `/oauth/consent${qs.toString() ? `?${qs.toString()}` : ""}`;
    redirect(`/login?callbackUrl=${encodeURIComponent(consentPath)}`);
  }

  const clientId = typeof params.client_id === "string" ? params.client_id : "";
  const scope = typeof params.scope === "string" ? params.scope : "";

  return <ConsentForm clientId={clientId} scope={scope} />;
}
