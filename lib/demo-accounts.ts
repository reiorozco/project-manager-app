/**
 * Shared demo accounts published in the README. Anyone can sign in with them,
 * so they must stay usable: they can browse and create, but cannot change
 * their credentials or delete data.
 *
 * Override with `DEMO_ACCOUNT_EMAILS` (comma-separated). Unset or blank uses
 * the defaults below.
 */
const DEFAULT_DEMO_ACCOUNT_EMAILS = [
  "manager@demo.com",
  "client@demo.com",
  "designer@demo.com",
];

function parseDemoAccountEmails(value: string | undefined): Set<string> {
  const emails = (value ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  return new Set(emails.length > 0 ? emails : DEFAULT_DEMO_ACCOUNT_EMAILS);
}

const demoAccountEmails = parseDemoAccountEmails(
  process.env.DEMO_ACCOUNT_EMAILS,
);

export function isDemoAccount(email: unknown): boolean {
  return (
    typeof email === "string" &&
    demoAccountEmails.has(email.trim().toLowerCase())
  );
}

export const DEMO_ACCOUNT_MESSAGES = {
  account:
    "This is a shared demo account: its password, email and profile can't be changed.",
  deleteProject:
    "Deleting projects is disabled for demo accounts. Create your own account to try it.",
  deleteFile:
    "Deleting files is disabled for demo accounts. Create your own account to try it.",
} as const;
