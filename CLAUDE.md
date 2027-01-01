# Firsthand

You send a link, someone records their screen in the browser, and you get the video.
Two kinds of people: the **owner** (logs in, creates links, watches videos) and the
**guest** (opens a link and records, never logs in).

## Stack

npm workspaces monorepo, TypeScript everywhere.

- `apps/web`: React, Vite, Tailwind, shadcn/ui
- `apps/api`: NestJS, PostgreSQL, BullMQ + Redis. The worker runs as a separate process
- `packages/shared`: types used by both
- Videos in a private Cloudflare R2 bucket

Some parts don't exist yet. Check the repo before you assume they do.

## Folder structure

Group code by feature, not by file type.

- `apps/web/src/features/<feature>/`: everything that belongs to one feature.
  Features: `recorder`, `requests` (customers, links and their videos), `auth`.
  Never put files loose in the feature folder. Each file goes in one of these:
  - `pages/`: one component per address in `App.tsx`
  - `components/`: parts used by the pages
  - `hooks/`: one hook per file
  - `api/`: calls to our API
  - `utils/`: small helper functions
  - `types.ts`: types used by several files of the feature
- `apps/web/src/shared/`: only things used by two or more features
- `apps/api/src/<feature>/`: one NestJS module per feature

A feature doesn't import from inside another feature in `apps/web`. If two features
need the same code, move it to `shared`. Don't create empty folders in advance.

## Commands

- `npm run dev`
- `npm run dev:api`
- `npm run lint`
- `npm run build`
- `npm test`: API tests, needs the database running

Run lint and build before you say a task is done.

## Rules that must never be broken

- Video files never pass through our API. The browser uploads to and downloads from
  R2 with presigned URLs
- The R2 API key stays in `apps/api`. Never in `apps/web`, never in a `VITE_` variable
- Before signing a URL: for a guest, check that the link is valid. For an owner, check
  that the recording belongs to them
- The server chooses the file name in R2, never the browser
- Link codes are long and random. Store their hash, and an encrypted copy so the owner can
  copy the link again. Never store the code itself
- Every background job must be safe to run twice
- Never commit secrets. Add new variables to `.env.example`

## How we work

- One issue = one branch = one pull request
- Commits: `feat:`, `fix:`, `chore:`, `test:`, `docs:`
- Do only what the issue asks. Suggest extras, don't build them
- Ask before adding a new dependency

## Design

Follow `DESIGN.md` for all UI.

Use shadcn/ui components. They live in `apps/web/src/shared/ui/`. To add one, run
`npx shadcn@latest add <name>` in `apps/web`, then check it against `DESIGN.md`. If it asks to
overwrite `button.tsx`, say no, or our styling is lost.

## Deliberately not built

- AI features (they come in version 2)
- Password login (Google only)
- Video editing, comments, mobile screen recording
- Kafka, microservices, Next.js
