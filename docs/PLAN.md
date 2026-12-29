# Delivery checklist

The supplied budget is 232 minutes. Protect time for deployment and review.
Use one branch per phase with small commits grouped by purpose. Check the
diff and the relevant acceptance criteria before integrating each branch.

- [x] 1 · Planning (12 min) · Define scope, schema, access, UI and AI log.
- [x] 2 · Foundation (30 min)
  - [x] Configure Next.js, TypeScript, ESLint, Tailwind and shadcn/ui.
  - [x] Add Supabase client factories and environment example. Test the local production preview.
  - [x] Verify Supabase Auth connectivity with the local public settings.
  - [x] Verify the Vercel foundation preview. Recheck hosted API settings after deployment.
- [x] 3 · Backend (40 min)
  - [x] Implement cookie authentication, document APIs and strict request validation.
  - [x] Run the migration and verify owner, writer and unrelated user permissions in embedded PostgreSQL.
  - [x] Apply the hosted migration, provision two accounts and verify real login and authenticated document queries.
- [x] 4 · Product (50 min) · Sign in, create, rename, format, autosave, refresh and reopen. Check failure recovery again during polish.
- [x] 5 · Sharing (25 min) · Grant, edit as recipient, verify both lists, reject rename and reshare, revoke and verify reads and writes fail.
- [x] 6 · Import (15 min) · Reopen an imported UTF-8 file. Check blank lines, unsupported files, empty files and the size boundary.
- [x] 7 · Quality (20 min) · Verified 18 Vitest tests, four local Chrome flows, lint, types and production build. Verified deployed sign-in, owner document access and logout.
  - [ ] Release check · Recheck import and recovery after the import and QA branches reach production.
- [ ] 8 · Documentation (20 min) · Verify README setup, update architecture and AI notes, list contents and limitations in SUBMISSION.md. Record a 3–5 minute walkthrough and save its URL in a text file.
- [ ] 9 · Submission (20 min) · Verify deployment, demo access and video. Package source without secrets, notes, URLs and any needed screenshots in one Drive folder. Check reviewer access.

If time runs short, stop at the limit. Report working and incomplete flows
and what another 2–4 hours would enable. Keep optional work behind core tests
and a usable deployment.
