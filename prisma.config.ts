import path from "node:path";
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local" });

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  migrations: {
    path: path.join("prisma", "migrations"),
  },
  datasource: {
    // Read with process.env (not the `env()` helper) so `prisma generate`
    // (postinstall) works without a database URL, e.g. in CI. Commands that
    // talk to the database (`migrate`, `db`) still fail clearly when unset.
    url: process.env.DIRECT_URL,
  },
});
