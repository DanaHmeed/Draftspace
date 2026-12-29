# Draftspace walkthrough

Chrome captures of the local production build using hosted Supabase. Narrated by a synthetic Windows voice. The recipient address is masked.

## 00:00 · Sign in

Draftspace is a shared writing workspace. In this walkthrough, a volunteer coordinator turns a plain text file into a field guide, asks a second writer to review it, and then closes access.

## 00:13 · Choose a starting point

The library separates documents you own from documents shared with you. You can start with a blank page or import existing notes. Here, the coordinator searches for a field guide before importing one.

## 00:26 · Import plain text

The browser reads a UTF-8 text file and turns each line into an editable paragraph. Import uses the same creation endpoint as a blank draft. There is no separate file storage service.

## 00:39 · Name and format

The file name supplies the first title. The coordinator renames it to Field guide for volunteers, then chooses Heading one for the first line. The title and the heading serve different purposes.

## 00:51 · Save the checklist

Here the coordinator adds a bulleted checklist. A short pause triggers autosave. The Saved indicator appears after the server acknowledges the edit. There is also a manual Save button and a keyboard shortcut.

## 01:05 · Find the draft

Back in the library, the new title appears under My documents. The list fetches only metadata, so opening the dashboard does not require downloading the full text of every draft.

## 01:17 · Reopen with formatting

Reopening the guide brings back the heading and list. The editor uses Tiptap. Postgres stores structured JSON, so reopening preserves formatting without the application having to render arbitrary uploaded HTML.

## 01:31 · Share as the owner

The owner opens Share. This dialog explains what writers can do. Granting access requires the exact email of an existing verified account. The application does not send invitations or expose a searchable user directory.

## 01:46 · Confirm access

The second writer now appears in the access list. The email is masked in this recording. A unique database constraint prevents duplicate grants, and the owner can revoke the permission here.

## 01:58 · Switch accounts

This is a separate browser session. The writer opens Shared with me and finds the guide. Switching views refreshes the list. That detail came from testing with two independent sessions.

## 02:10 · Check permissions

Notice the Shared label. The title is read only, and the writer cannot share the draft again. Server checks, database row policies and a title change trigger enforce the rules even outside the interface.

## 02:23 · Edit as a writer

The writer adds a reminder about reporting wildlife sightings. Saving uses the last known revision. If somebody else saved first, the stale update fails and the editor offers a plain text recovery download.

## 02:37 · Review the change

The owner reloads and sees the new reminder. This is asynchronous collaboration. Live merging, comments, and version history were deliberately deferred to focus on reliable saving and clear ownership within the time available.

## 02:51 · Revoke access

The owner chooses Revoke. The list now says only the owner has access. The old browser tab may still display previously loaded text, but future reads and writes must pass the access check again.

## 03:04 · Verify the boundary

Here the writer reloads and sees that the document is unavailable. Automated browser tests also attempt a direct update after revocation. Both operations fail, which verifies more than simply hiding the controls.

## 03:18 · Test on mobile

The mobile layout gives the title its own row. A separate test simulates a dropped save, retries it, then forces a conflict and checks that the downloaded text matches the unsaved draft.

## 03:30 · How AI helped

ChatGPT helped break down the assessment. Codex drafted routes, database policies and tests. The initial idea of simulated account switching was replaced with real Supabase sessions to test access across two independent browsers.

## 03:45 · What the tests changed

The first sharing test refreshed the writer's page manually. That hid a stale library. Removing the refresh exposed the issue and led to fetching fresh data when switching views. The revised test passed.

## 03:58 · Next steps

With more time, the first improvement would be a side by side conflict view so writers can compare changes before saving. The current release keeps the core workflow small, from the first imported line to the final access check.
