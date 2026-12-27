"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function ConsentForm({ clientId, scope }: { clientId: string; scope: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(accept: boolean) {
    setPending(true);
    setError(null);
    try {
      const res = await authClient.oauth2.consent({ accept });
      if (res.error) throw new Error(res.error.message || "Consent failed");
      const data = res.data as { redirectURI?: string; redirectTo?: string; uri?: string } | null;
      const redirect = data?.redirectURI || data?.redirectTo || data?.uri;
      if (redirect) {
        window.location.href = redirect;
        return;
      }
      router.push("/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Consent failed");
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Authorize MCP client"
      footer={
        <p className="text-sm text-muted-foreground">
          Only the configured admin account can approve this.
        </p>
      }
    >
      <div className="space-y-3 text-sm">
        <p className="text-muted-foreground">
          Allow this MCP client to access the TCL Guide admin MCP server as you.
        </p>
        <div className="rounded-2xl border border-border/60 bg-background/60 p-3">
          <div className="text-muted-foreground">Client</div>
          <div className="font-medium break-all">{clientId || "Unknown client"}</div>
        </div>
        {scope ? (
          <div className="rounded-2xl border border-border/60 bg-background/60 p-3">
            <div className="text-muted-foreground">Requested scope</div>
            <div className="font-medium break-all">{scope}</div>
          </div>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <div className="flex gap-3">
          <Button className="flex-1" disabled={pending} onClick={() => submit(true)}>
            {pending ? "Authorizing..." : "Authorize"}
          </Button>
          <Button
            className="flex-1"
            variant="outline"
            disabled={pending}
            onClick={() => submit(false)}
          >
            Deny
          </Button>
        </div>
      </div>
    </AuthShell>
  );
}
