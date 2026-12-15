import "server-only";

import { headers } from "next/headers";

import { auth, getAdminEmail } from "@/lib/auth";

import { isAdminEmail } from "./admin-identity";

export async function getServerSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (
    !session ||
    session.user.role !== "admin" ||
    !isAdminEmail(session.user.email, getAdminEmail())
  ) {
    return null;
  }
  return session;
}

export async function requireAdmin() {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}
