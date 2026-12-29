# Workspace design

Use a quiet canvas with a single indigo primary action per view.

| Token | Value |
| --- | --- |
| Canvas and paper | #F7F8FA and #FFFFFF |
| Text and secondary text | #182230 and #475467 |
| Primary and hover | #4338CA and #3730A3 |
| Divider and input border | #E4E7EC and #667085 |
| Success and error text | #067647 and #B42318 |
| Type | System sans, 14/20 px controls, 16/26 px document, 28/36 px page title |
| Spacing | 4 px base, 8 px control gaps, 16 px groups, 24 px sections, 8 px corner radius |

Build with Tailwind and shadcn/ui. Use visible focus rings, text labels for
status, named icon buttons and keyboard-operable controls. Use 44 px touch
targets and respect reduced motion.

## Screen flow

1. **Sign in** with email and password in a centered form. Keep email on
   failure, explain invalid credentials inline and disable repeat submissions.
2. **Documents** opens on My documents. Put Shared with me beside it with
   a count. Place New document and Import .txt above a list ordered by
   last edit. Show title, ownership and last edit time. On narrow screens,
   stack metadata below each title. Show skeleton rows while loading, a
   create action for an empty library and guidance for an empty shared list.
   Display the UTF-8 and 256 KiB limit before choosing a file.
3. **Editor** has Back, title, save status, Save and owner-only Share.
   Writers see a read-only title and a Shared label. Keep a sticky toolbar
   above a centered 760 px writing area. Include headings, bold, italic,
   underline, bullets and numbering. Show active styles with pressed states.
   Allow toolbar scrolling on small screens. Announce Unsaved, Saving,
   Saved or Save failed with Retry. Warn before leaving with unsaved edits.
4. **Share** opens a dialog with recipient email, Grant access, current
   writers and Revoke controls. Explain that writers can edit text. Keep
   errors inline. Trap focus, support Escape and restore focus on close.

Check keyboard navigation and widths of 375 px and 1440 px. Verify that
long titles wrap or truncate without pushing Save off screen.
