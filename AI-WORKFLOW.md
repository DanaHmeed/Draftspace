# AI workflow log

ChatGPT helped interpret the brief. Codex implemented and tested the
application in the repository. The assessment timebox shaped the decision
to deliver asynchronous editing and defer live synchronization. Two useful
checks on AI-generated work were direct database permission tests and a
two-browser test that exposed a stale document list.

## Phase 1 · Planning

ChatGPT summarized the brief and proposed a stack. Codex compared the supplied
execution plan with the assessment and drafted the product scope, access
matrix, schema, UI states and acceptance checklist.

The initial suggestion used simulated account switching. The supplied plan
chose Supabase Auth, so the design uses two pre-created accounts with real
sessions. The plan’s sharing endpoints covered grant and revoke. Codex added
a proposed owner-only list endpoint so the dialog can show whom to revoke.

Reviewing the access matrix exposed a gap in relying on row policies alone.
The design adds a separate check for title changes. Verify this later with
a direct database update as a shared writer and a request through the API.
No runtime behavior has been tested in this phase.

## Phase 2 · Foundation

Codex scaffolded the Next.js files in the existing repository and adapted
the button and typography to use shared theme tokens. The earlier directory
sketch included empty feature folders. We deferred those until they hold
working code. Supabase configuration is checked when a client is created
so the preview can render before a project exists.

Local checks included ESLint, TypeScript, production build, an HTTP request
for the page and its CSS, and synthetic configuration values covering missing
settings, a secret key prefix and a publishable key prefix. These checks
do not exercise real sessions or a hosted database.

## Phase 3 · Backend

Codex drafted the migration, cookie-based routes and tests. Docker was not
running locally, so the database tests use PGlite with simulated auth roles
and auth.uid(). This runs the SQL policies and triggers directly. A separate
local HTTP test exercises the Supabase client and session cookie handling
against simulated responses. The built server also rejected anonymous document
requests and malformed login bodies. For hosted setup, Codex corrected the
pooler URL and loaded the Supabase root certificate for the migration process.
The migration committed and both reviewer accounts passed password sign-in
and an authenticated zero-row documents query. The full permission matrix
was tested locally.

## Phase 4 · Workspace

Codex implemented the Tiptap editor and an end-to-end Playwright test.
Chrome exposed a problem the route fixtures missed. Next reconstructed an
internal address that differed from the browser's origin and rejected login.
The fix compares the origin with the request host and protocol. A regression
test also checks rejection of a different origin. The local production build
then passed the Chrome flow against hosted Supabase, including formatting
after reload and a narrow viewport overflow check.

## Phase 5 · Sharing

Codex implemented owner checks in the routes and database, then exercised
them in embedded PostgreSQL and two separate Chrome sessions against hosted
Supabase. The initial browser test reloaded the writer’s dashboard, hiding
a stale list. We removed that reload and changed the dashboard to fetch
fresh metadata on view changes. The test also sends direct requests to
verify that hiding owner controls is only a UI convenience.

## Phase 6 · Text import

Codex implemented browser-side conversion and reused document creation.
The import limits account for both raw bytes and paragraph count. Unit tests
cover encoding, line endings, literal markup and size boundaries. The first
Chrome assertion matched both the application error and the Next.js route
announcer. Scoping it to the dashboard verified that the empty file caused
no creation request. The test then imported, edited and reopened a valid draft.

## Phase 7 · Quality

Codex separated transient failures from conflicts and lost access. Retrying a
stale revision would keep failing, so the editor offers a plain-text download.
A mobile Chrome test simulated a dropped request, successful retry and conflict,
then compared the downloaded file with the unsaved draft. A separate live
check verified login, document access and logout. Production still lacked the
import control at the time of that check.

## Phase 8 · Review materials

After the release merged, a second live Chrome check confirmed that Import
was visible. Codex captured the working application locally against hosted
Supabase, masked the writer address and assembled the walkthrough with
FFmpeg. Microsoft Zira provides synthetic narration. The recording uses
screen captures from two sessions. It does not represent the applicant's voice.
