import { expect, test } from "vitest";
import { createDocument, updateDocument } from "../src/features/documents/schema";

test("defaults blank drafts and preserves supported marks", () => {
  expect(createDocument.parse({}).title).toBe("Untitled document");
  const content = { type: "doc", content: [{ type: "paragraph", content: [
    { type: "text", text: "Hello", marks: [{ type: "bold" }] },
  ] }] };
  expect(updateDocument.parse({ revision: 1, content }).content).toEqual(content);
});

test.each([
  { title: " " }, { title: "x".repeat(121) }, { owner_id: "other" },
  { content: { type: "doc", content: [] } },
  { content: { type: "doc", content: [{ type: "script" }] } },
])("rejects invalid create input %j", input => {
  expect(createDocument.safeParse(input).success).toBe(false);
});

test("requires changes with the last known revision", () => {
  expect(updateDocument.safeParse({ revision: 1 }).success).toBe(false);
  expect(updateDocument.safeParse({ title: "Draft" }).success).toBe(false);
  expect(updateDocument.parse({ revision: 2, title: " Draft " }).title).toBe("Draft");
});
