import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import prisma from "@/lib/prisma";

const PRODUCTION_ORIGIN = "https://project-manager-app-cyan.vercel.app";

/**
 * Origins allowed to call the auth API, in addition to `BETTER_AUTH_URL`
 * (always trusted by Better Auth). Only exact origins of this app: its
 * production URL and the URLs Vercel assigns to the current deployment.
 * Never a wildcard over vercel.app, which would trust any Vercel project.
 */
function getTrustedOrigins(): string[] {
  const origins = new Set<string>([PRODUCTION_ORIGIN]);

  // System environment variables provided by Vercel (host names, no scheme).
  const vercelHosts = [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
  ];
  for (const host of vercelHosts) {
    if (host) origins.add(`https://${host}`);
  }

  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
  }

  return [...origins];
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  trustedOrigins: getTrustedOrigins(),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: {
        type: ["CLIENT", "PROJECT_MANAGER", "DESIGNER"] as const,
        required: false,
        defaultValue: "CLIENT",
        input: false,
      },
    },
  },
  plugins: [nextCookies()],
});
