export function isAdminMcpSubject(
  claims: Record<string, unknown>,
  userEmail: string | null | undefined,
  adminEmail: string,
) {
  const sub = typeof claims.sub === "string" ? claims.sub.trim() : "";
  const email = userEmail?.trim().toLowerCase() ?? "";
  return !!sub && !!email && email === adminEmail.trim().toLowerCase();
}
