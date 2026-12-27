import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { cimd } from "@better-auth/cimd";
import { fetchClientMetadataResource } from "@better-auth/cimd/node";
import { mcp } from "@better-auth/mcp";
import { APIError } from "better-auth/api";
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins/admin";
import { jwt } from "better-auth/plugins/jwt";
import { sql } from "drizzle-orm";

import { isAdminEmail, normalizeEmail } from "../features/auth/admin-identity";
import { db } from "./db";
import {
  account,
  jwks,
  oauthAccessToken,
  oauthClient,
  oauthClientAssertion,
  oauthClientResource,
  oauthConsent,
  oauthRefreshToken,
  oauthResource,
  session,
  user,
  verification,
} from "./db/schema";

export function getAdminEmail() {
  const email = process.env.ADMIN_EMAIL;
  if (!email?.trim()) {
    throw new Error("Missing required environment variable: ADMIN_EMAIL");
  }
  return normalizeEmail(email);
}

export function getAdminMcpResource() {
  return `${(process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "")}/api/admin/mcp`;
}

export const auth = betterAuth({
  disabledPaths: ["/token"],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user,
      session,
      account,
      verification,
      jwks,
      oauthClient,
      oauthResource,
      oauthClientResource,
      oauthRefreshToken,
      oauthAccessToken,
      oauthConsent,
      oauthClientAssertion,
    },
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
  },
  user: {
    changeEmail: { enabled: false },
    deleteUser: { enabled: false },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (newUser) => {
          const adminEmail = getAdminEmail();
          if (!isAdminEmail(newUser.email, adminEmail)) {
            throw new APIError("FORBIDDEN", {
              message: "Only the configured admin account can register.",
            });
          }
          const [existing] = await db
            .select({ id: user.id })
            .from(user)
            .where(sql`lower(${user.email}) = ${adminEmail}`)
            .limit(1);
          if (existing) {
            throw new APIError("FORBIDDEN", {
              message: "The admin account has already been registered.",
            });
          }
          return {
            data: {
              email: adminEmail,
              role: "admin",
            },
          };
        },
      },
    },
  },
  rateLimit: {
    enabled: true,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 3 },
    },
  },
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
  },
  plugins: [
    admin(),
    jwt({ disableSettingJwtHeader: true }),
    mcp({
      resource: getAdminMcpResource(),
      loginPage: "/login",
      consentPage: "/oauth/consent",
    }),
    cimd({
      fetchClientMetadataResource,
      metadataProfile: "mcp-2026-07-28",
    }),
  ],
});
