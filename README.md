# Draftspace

Draftspace is a shared writing workspace for the Ajaia assessment. An owner can start a draft, format it and invite another writer to edit it. Both writers
can reopen the saved document from their own dashboards.

## First release

The core flow covers sign-in, document creation and renaming, rich text,
explicit saving, reopening, sharing, revocation and plain-text import.
The release also needs a working deployment, automated tests and reviewer
instructions. Autosave, search and undo/redo follow the core flow as time allows.

Live coediting, comments, version history and PDF or DOCX export are out of scope.

## Development status

The foundation includes a runnable preview. Editing, authentication and
sharing are planned for later phases.

### Run locally

Use Node.js 22 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The preview works without
credentials. To configure Supabase, copy `.env.example` to `.env.local`,
fill in the project URL and publishable key, and restart the server. Never
put a secret key in a public variable.

### Checks and deployment

Run `npm run lint`, `npm run typecheck` and `npm run build`.
Use `npm start` to serve the production build.

For Vercel, use the repository root with the Next.js preset and Node 22.
Set the two variables from `.env.example` for Preview and Production before
building features that use Supabase. The static preview alone does not
verify database connectivity.

### Project notes

- [Architecture and permissions](ARCHITECTURE.md)
- [Workspace design](docs/DESIGN.md)
- [Delivery checklist](docs/PLAN.md)
- [AI workflow log](AI-WORKFLOW.md)
