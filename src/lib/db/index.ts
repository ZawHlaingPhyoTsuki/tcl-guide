import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import { schema } from "./schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Missing required environment variable: DATABASE_URL");

export const db = drizzle(neon(connectionString), { schema });
