# Draftspace visual system

The wordmark pairs a split D with a vermilion corner. A typewriter print
introduces the writing workspace on the sign-in screen. Inside the app, a
dark masthead holds navigation and a simple rule separates controls from
the documents. The writing surface shares the page background.

| Role | Value |
| --- | --- |
| Paper and ink | #FAF8EF and #122E29 |
| Primary action and hover | #164E40 and #10392E |
| Active rule and toolbar selection | #CE482A and #EDBB55 |
| Secondary text | #57655C |
| Navigation and controls | DM Sans, 14–16 px |
| Titles and writing | Source Serif 4, 19 px body in a 680 px column |
| Controls | 3 px corners and 44 px minimum action height |

Both typefaces are served locally. Theme variables live in src/app/globals.css.
The document index supports title search and date sorting within each view.
The editor keeps title, save status and formatting controls visible as the
document scrolls. On small screens the toolbar scrolls independently.

## Interaction goals

1. **Sign in** with email and password beside the print. Keep email on
   failure, explain invalid credentials inline and disable repeat submissions.
2. **Documents** opens on My documents. Put Shared with me beside it with
   a count. Place New document and Import .txt above a list ordered by
   last edit. Show title, ownership and last edit time. On narrow screens,
   stack metadata below each title. Show skeleton rows while loading, a
   create action for an empty library and guidance for an empty shared list.
   Display the UTF-8 and 256 KiB limit before choosing a file.
3. **Editor** has Back, title, save status, Save and owner-only Share.
   Writers see a read-only title and a Shared label. Keep a sticky toolbar
   above a centered writing column. Include headings, bold, italic,
   underline, bullets and numbering. Show active styles with pressed states.
   Allow toolbar scrolling on small screens. Announce Unsaved, Saving,
   Saved or Save failed with Retry. Warn before leaving with unsaved edits.
4. **Share** opens a dialog with recipient email, Grant access, current
   writers and Revoke controls. Explain that writers can edit text. Keep
   errors inline. Trap focus, support Escape and restore focus on close.

Check keyboard navigation and widths of 375 px and 1440 px. Verify that
long titles wrap or truncate without pushing Save off screen.