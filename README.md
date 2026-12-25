# Project Manager

> A multi-role project management app for design teams — clients brief work, project managers assign it, and designers deliver, all through one role-aware workflow.

<p align="center">
  <a href="https://project-manager-app-cyan.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo"/></a>
  <img src="https://img.shields.io/badge/Next.js_16-000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4"/>
  <img src="https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma"/>

</p>

## Live Demo

**[project-manager-app-cyan.vercel.app](https://project-manager-app-cyan.vercel.app)**

Sign in with any of the accounts below to explore the app. Each one lands on a different role-based experience — what you can see, create, assign, and approve changes per role.

| Role | Email | Password |
|------|-------|----------|
| Project Manager | `manager@demo.com` | `demo1234` |
| Client | `client@demo.com` | `demo1234` |
| Designer | `designer@demo.com` | `demo1234` |

The demo accounts are shared, so they are protected server-side: they can browse, create and edit, but cannot delete projects or files, or change their password, email or profile. Register your own account to try everything.

## Tech Stack

- **Framework** — [Next.js 16](https://nextjs.org/) (App Router, React Server Components)
- **Language** — TypeScript 5, React 19
- **Styling** — Tailwind CSS v4, [shadcn/ui](https://ui.shadcn.com/) (new-york), Lucide icons
- **ORM** — Prisma 7 (`@prisma/adapter-pg` driver adapter, configured in `prisma.config.ts`)
- **Database** — Vercel Postgres (Neon)
- **Auth** — Better Auth (self-hosted)
- **Storage** — Vercel Blob
- **Data fetching** — TanStack React Query 5
- **Forms & validation** — React Hook Form + Zod (forms and API request bodies)

## Key Features

- **Role-based access** for three roles — Clients, Project Managers, and Designers — each with a tailored view and permission set. Project Managers see everything; Clients see the projects they created; Designers see only projects assigned to them.
- **Project lifecycle** with a four-stage status (`Draft` → `In progress` → `In review` → `Done`) and optional due dates.
- **Role-aware status workflow** — Designers can move work forward and submit it for review, while only the Project Manager or the owning Client can give final approval and mark a project as `Done`. Enforced server-side, not just in the UI.
- **Search, filter, and sort** on the projects list — search by title or description, filter by status, and sort projects across the workflow.
- **File uploads to Vercel Blob** with drag-and-drop, plus client-side validation of file count, size, and type.
- **Light / dark theme** via `next-themes`, with a no-flash toggle.
- **Responsive design** that holds up from mobile to desktop.

## Architecture Notes

- **Application-level authorization in a service layer.** All access rules live in [`lib/services/project-service.ts`](lib/services/project-service.ts) (`canViewProject`, `canManageProject`, `canUpdateProjectStatus`, `updateProjectStatus`). Permissions are resolved server-side so every API route shares the same source of truth — including the workflow rule that reserves the final `Done` sign-off for managers and clients.
- **Type-safe data with Prisma + Zod.** Prisma models the domain (`User`, `Project`, `File`) end to end, while Zod schemas validate form input via the React Hook Form resolver.
- **Optimistic-friendly data fetching with React Query.** Server state is fetched and mutated through TanStack Query hooks (`app/projects/_hooks/`), keeping caches in sync after create / update / delete and during status changes.
- **Design tokens & theming via CSS variables.** Colors are defined as OKLCH custom properties in `app/globals.css` (including dedicated `--status-*` tokens) and mapped through Tailwind v4's `@theme`, so light/dark and status colors stay consistent across the UI.

## Screenshots

<!-- Screenshots to be added -->

![Dashboard showing project stats and recent projects across roles](docs/screenshot-dashboard.png)

![Projects list with search, status filter, and sorting controls](docs/screenshot-projects.png)

## Getting Started

### Prerequisites

- Node.js 22+
- A [Vercel](https://vercel.com/) account with Postgres (Neon) and Blob storage provisioned

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```bash
# Postgres connection (Neon)
DATABASE_URL=
DIRECT_URL=

# Vercel Blob read/write token
BLOB_READ_WRITE_TOKEN=

# Better Auth configuration
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

# Optional: comma-separated shared demo accounts (defaults to the three above)
DEMO_ACCOUNT_EMAILS=
```

Pull environment variables from Vercel:

```bash
vercel env pull
```

### 3. Set up the database

```bash
npx prisma generate         # generate the Prisma client (also runs on npm install)
npx prisma migrate deploy   # apply prisma/migrations to your database
```

> Schema changes go through `npx prisma migrate dev --name <change>` (creates a migration) and `npx prisma migrate deploy` against production. `prisma/migrations/0_init` is a baseline of the full schema, including the Better Auth tables, marked as applied in production on 2026-12-25 with `prisma migrate resolve`. Don't use `db push` against production: it bypasses the migration history.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For a production build, run `npm run build` followed by `npm run start`. Lint with `npm run lint` (ESLint CLI) and type-check with `npx tsc --noEmit`; CI runs both plus a build on every push and pull request.

## Project Structure

```
app/
  api/              # Route handlers (projects, files, status, upload, designers)
  auth/             # Login and register pages, auth context
  components/       # Feature UI (dashboard, forms, projects, navbar, theme)
  projects/         # Project routes + colocated hooks and utils
  globals.css       # OKLCH design tokens and Tailwind theme
components/ui/      # shadcn/ui primitives
lib/
  services/         # Application/authorization service layer
  validation/       # Zod schemas for API request bodies
  api.ts            # Shared API error handling and body parsing
  demo-accounts.ts  # Shared demo account rules
  file-paths.ts     # Per-user Blob upload paths
  auth.ts           # Better Auth server setup
  auth-client.ts    # Better Auth client setup
  prisma.ts         # Prisma client singleton
prisma/
  schema.prisma     # User, Project, File models + enums
proxy.ts            # Route protection (Next.js 16 proxy, formerly middleware)
```
