import "dotenv/config";

import { spawnSync } from "node:child_process";

const email = process.env.ADMIN_EMAIL?.trim();
const name = process.argv.slice(2).join(" ").trim();

if (!email) {
  throw new Error("Set ADMIN_EMAIL in .env before creating the admin account.");
}
if (!name) {
  throw new Error('Usage: pnpm run admin:create -- "Admin Name"');
}

const result = spawnSync(
  "pnpm",
  ["dlx", "auth@1.7.30", "create-admin", "--email", email, "--name", name, "--role", "admin"],
  { stdio: "inherit" },
);

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
