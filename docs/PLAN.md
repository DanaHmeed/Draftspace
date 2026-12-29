# Delivery checklist

The supplied budget is 232 minutes. Protect time for deployment and review.
Use one branch per phase with small commits grouped by purpose. Check the
diff and the relevant acceptance criteria before integrating each branch.

- [x] 1 · Planning (12 min) · Define scope, schema, access, UI and AI log.
- [ ] 2 · Foundation (30 min)
  - [x] Configure Next.js, TypeScript, ESLint, Tailwind and shadcn/ui.
  - [x] Add Supabase client factories and environment example. Test the local production preview.
  - [ ] Provision Supabase, configure real values and verify connectivity.
  - [ ] Deploy and check a Vercel preview.
- [ ] 3 · Backend (40 min) · Apply migrations and RLS, set up two reviewer accounts, validate API requests and test owner and unrelated user access.
- [ ] 4 · Product (50 min) · Sign in, create, rename, format, save, refresh and reopen. Verify failed saves retain edits. Add autosave if feasible.
- [ ] 5 · Sharing (25 min) · Grant, edit as recipient, verify both lists, reject rename and reshare, revoke and verify reads and writes fail.
- [ ] 6 · Import (15 min) · Reopen an imported UTF-8 file. Check blank lines, unsupported files, empty files and the size boundary.
- [ ] 7 · Quality (20 min) · Run Vitest authorization and validation tests, lint, type checks and production build. Check mobile, desktop and deployed flows.
- [ ] 8 · Documentation (20 min) · Verify README setup, update architecture and AI notes, list contents and limitations in SUBMISSION.md. Record a 3–5 minute walkthrough and save its URL in a text file.
- [ ] 9 · Submission (20 min) · Verify deployment, demo access and video. Package source without secrets, notes, URLs and any needed screenshots in one Drive folder. Check reviewer access.

If time runs short, stop at the limit. Report working and incomplete flows
and what another 2–4 hours would enable. Keep optional work behind core tests
and a usable deployment.
