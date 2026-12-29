# Draftspace

Draftspace is a shared writing workspace for the Ajaia assessment. An owner can start a draft, format it and invite another writer to edit it. Both writers
can reopen the saved document from their own dashboards.

[Open Draftspace](https://draftspace-three.vercel.app) · [Reviewer guide](SUBMISSION.md) · [Walkthrough transcript](docs/WALKTHROUGH.md)

## Try the editor

Sign in with a reviewer account, create a document and click its title to
rename it. Format text with the toolbar and watch the save status. Changes
save after 800 ms of inactivity. Save or Ctrl/Cmd+S saves immediately.
Search titles in the dashboard or choose **Import .txt** to create a new
editable document. Choose one UTF-8 plain text file up to 256 KiB and
10,000 lines. The filename becomes the title, without its extension.
Blank lines are preserved and markup stays literal. The browser reads the
file locally and saves the document content without storing an attachment.
Empty, binary and incorrectly encoded files are rejected.

### Review sharing

1. Sign in as the first reviewer and open a document you own.
2. Choose Share, enter the second reviewer's email and select Grant access.
3. Sign in as the second reviewer in a separate browser profile and select
   Shared with me. Open the draft, edit its text and wait for Saved.
4. Reload in the owner window to see the edit. Open Share and choose Revoke.
   The former writer can no longer fetch or save the document. Revocation
   cannot erase text already loaded in another browser.

Sharing grants editing to an existing verified account. No email is sent.
Edits appear on reload. Simultaneous live editing is outside this release.

### Run locally

Use Node.js 22 and npm. From the repository root, copy `.env.example` to
`.env` and set `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for a Supabase project you control.
Keep server secrets out of public variables. Install the dependencies first.

```sh
npm ci
```

For a new project, complete the database setup below. If the database and
accounts already exist, run `npm run dev` and open
[localhost:3000](http://localhost:3000).

### Database and reviewer setup

For a fresh Supabase project, add the two public settings from `.env.example`
to an ignored local `.env` file. The setup script reads this file explicitly.
Use the same project for all settings. Add two setup-only variables locally
and remove them after provisioning. Never prefix them with NEXT_PUBLIC_.

- `DATABASE_URL` is the Session pooler URI with the password URL-encoded.
  Use port 5432 and omit query options.
- `SUPABASE_SECRET_KEY` is the server-only sb_secret_ key.

Run the migration once against an empty project, then create the accounts.

```sh
node --env-file=.env scripts/setup.mjs migrate
node --env-file=.env scripts/setup.mjs seed
```

If Node reports a self-signed certificate in the chain, download the
project's trusted root certificate from Supabase Database Settings and
set `NODE_EXTRA_CA_CERTS` to its absolute path before running the command.
Keep TLS verification enabled.

For a database with only the initial documents migration, run the migration command with
`--sharing-only`. Alternatively, run missing SQL files in filename order in
the Supabase SQL editor. Use only one migration method.
The seed script generates two email/password pairs in
the ignored `.env.reviewers` file and checks sign-in and document access.
Keep that file private. Do not include it in source archives. Ownership
belongs to the creator of each document, independent of account labels.

### API

Send JSON from the same origin and retain session cookies. POST email and
password to `/api/auth/login` and POST to `/api/auth/logout` to sign out.
GET `/api/documents` lists accessible metadata. POST an empty object to
create a draft. GET `/api/documents/:id` retrieves content. PATCH the same
URL with the current revision and a title or content. A stale save returns
409. Keep local edits and reload only after the user confirms.

After provisioning, run `npm run dev`, open [localhost:3000](http://localhost:3000)
and sign in with a generated account.

### Checks and deployment

Run `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`.
Vitest uses embedded PostgreSQL and a local HTTP test server. No cloud
credentials are required for tests.
Use `npm start` to serve the production build.

For Vercel, use the repository root with the Next.js preset and Node 22.
Set only NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
for Preview and Production.

After building, run `npx playwright test -c e2e/playwright.config.ts` with
Chrome installed and local reviewer credentials available. This opt-in test
creates three sample documents in the configured Supabase project. The
mobile recovery test uses simulated responses and writes no hosted data.

For a read-only check of the deployed library, run
`npx playwright test -c e2e/live.config.ts` with the reviewer credentials.
This checks both accounts, opening an existing owned document, the import
control, switching to the shared library and signing out.

If a temporary save fails, use Retry. If another writer saved first or your
access changed, download the unsaved text before leaving. This recovery file
preserves plain text only. Reload the document to see the latest saved version.

### Project notes

- [Architecture and permissions](ARCHITECTURE.md)
- [Workspace design](docs/DESIGN.md)
- [Delivery checklist](docs/PLAN.md)
- [AI workflow log](AI-WORKFLOW.md)
