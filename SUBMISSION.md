# Draftspace · Ajaia assessment

[Open the live workspace](https://draftspace-three.vercel.app) or [browse the source](https://github.com/DanaHmeed/Draftspace).
Use the two reviewer accounts provided separately. No local setup is needed
to test the hosted product. Use sample content only because the accounts
are shared among reviewers.

## A three-minute review

1. Sign in with the first account. Choose **New document** or import a small
   UTF-8 text file. Rename the document, add a heading and a list, wait for
   **Saved**, then reload to confirm the formatting persists.
2. Choose **Share**, enter the second account’s email and grant access.
3. In a private window, sign in with the second account. Open **Shared with me**,
   edit a line and wait for **Saved**. The title is read-only for this writer.
4. Reload the owner’s page and confirm the change. Revoke access in **Share**.
   Reload the second window to verify the document is unavailable.

## Materials

| Item | Where to find it |
| --- | --- |
| Application and setup | Draftspace-source.zip contains [README](README.md), src/, scripts/, package manifests and configuration |
| Live product | [Draftspace on Vercel](https://draftspace-three.vercel.app) and LIVE-URL.txt |
| Sample import | Field-notes.txt |
| Database | supabase/migrations/ with document and sharing migrations |
| Tests | tests/ for Vitest and e2e/ for Playwright |
| Engineering decisions | [Architecture](ARCHITECTURE.md) and [AI workflow](AI-WORKFLOW.md) |
| Product notes | [Design](docs/DESIGN.md) and [delivery checklist](docs/PLAN.md) |
| Walkthrough | [Timed transcript](docs/WALKTHROUGH.md) and separate Draftspace-walkthrough.mp4, 4 min 12 sec |

The recording combines captioned Chrome captures and synthetic narration.
The video and reviewer credentials are distributed outside the public repository.
Reviewers receive credentials privately. The ZIP contains the source and all
documentation. The review folder also includes standalone copies of the notes.

## Verification and limits

The production build, lint, TypeScript checks, 18 Vitest tests and four local
Chrome workflows passed. The local workflows exercised import, editing,
sharing and recovery. Live checks covered both accounts, the import control,
opening an owned draft, the shared library and logout. The mobile recovery
check simulated network errors.

Writers see each other's changes after reload. Sharing requires an existing
verified account and sends no email. Import supports plain text only, up to
256 KiB and 10,000 lines. Comments, version history, simultaneous editing
and formatted export were deferred.

## With another two to four hours

First, show the saved and unsaved versions side by side after a conflict
and let the writer preserve their formatted draft as a new document. Then
add a two-session regression test that forces competing saves and verifies
that both versions remain recoverable.
