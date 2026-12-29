import { expect, test } from "vitest";
import {
  importText,
  maxBytes,
  maxLines,
} from "../src/features/documents/import-text";
import { createDocument } from "../src/features/documents/schema";

test("imports literal UTF-8 text with BOM, mixed line endings and empty paragraphs", async () => {
  const draft = await importText(
    new File(["\uFEFFשלום\r\n\r<em>draft</em>\n"], " Field notes.TXT"),
  );
  expect(createDocument.parse(draft)).toEqual(draft);
  expect(draft.title).toBe("Field notes");
  expect(draft.content.content.map((p) => p.content?.[0].text)).toEqual([
    "שלום",
    undefined,
    "<em>draft</em>",
    undefined,
  ]);
});

test("accepts exactly 256 KiB and avoids splitting emoji in titles", async () => {
  const file = new File(["é".repeat(maxBytes / 2)], "a".repeat(119) + "🌿.txt");
  const draft = await importText(file);
  expect(draft.title).toBe("a".repeat(119));
  expect(createDocument.safeParse(draft).success).toBe(true);
});

test.each([
  [new File(["abc"], "notes.txt.exe"), "Choose a .txt"],
  [new File([" \n\t"], "notes.txt"), "no text"],
  [new File(["a\0b"], "binary.txt"), "control characters"],
  [new File([new Uint8Array([255])], "bad.txt"), "UTF-8"],
  [new File(["x".repeat(maxBytes + 1)], "large.txt"), "256 KiB"],
  [new File(["a\n".repeat(maxLines)], "lines.txt"), "10,000"],
])("rejects invalid input %s", async (file, reason) => {
  await expect(importText(file)).rejects.toThrow(reason);
});
