import { betterAuth } from "better-auth";
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import prisma from "@/lib/prisma";
import { DEMO_ACCOUNT_MESSAGES, isDemoAccount } from "@/lib/demo-accounts";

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

/**
 * Auth endpoints that would let a visitor alter or lock out a shared demo
 * account (credentials, email, profile, sessions of other visitors, deletion).
 */
const DEMO_BLOCKED_AUTH_PATHS = new Set([
  "/change-password",
  "/change-email",
  "/update-user",
  "/delete-user",
  "/revoke-session",
  "/revoke-sessions",
  "/revoke-other-sessions",
]);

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
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/request-password-reset") {
        if (isDemoAccount(ctx.body?.email)) {
          throw new APIError("FORBIDDEN", {
            message: DEMO_ACCOUNT_MESSAGES.account,
          });
        }
        return;
      }

      if (!DEMO_BLOCKED_AUTH_PATHS.has(ctx.path)) {
        return;
      }

      const session = await getSessionFromCtx(ctx);
      if (isDemoAccount(session?.user.email)) {
        throw new APIError("FORBIDDEN", {
          message: DEMO_ACCOUNT_MESSAGES.account,
        });
      }
    }),
  },
  plugins: [nextCookies()],
});
