import { z } from "zod";

const mark = z.strictObject({ type: z.enum(["bold", "italic", "underline"]) });
const inline = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("hardBreak") }),
  z.strictObject({
    type: z.literal("text"),
    text: z.string().min(1).refine(text => !text.includes("\0")),
    marks: z.array(mark).max(3).optional(),
  }),
]);
const line = z.array(inline).optional();
const paragraph = z.strictObject({ type: z.literal("paragraph"), content: line });
const heading = z.strictObject({
  type: z.literal("heading"),
  attrs: z.strictObject({ level: z.int().min(1).max(6) }),
  content: line,
});
const items = z.array(z.strictObject({
  type: z.literal("listItem"),
  content: z.array(paragraph).min(1),
})).min(1);

const content = z.strictObject({
  type: z.literal("doc"),
  content: z.array(z.discriminatedUnion("type", [
    paragraph, heading,
    z.strictObject({ type: z.literal("bulletList"), content: items }),
    z.strictObject({
      type: z.literal("orderedList"), content: items,
      attrs: z.strictObject({ start: z.int().positive(), type: z.string().nullable().optional() }).optional(),
    }),
  ])).min(1),
});
const title = z.string().trim().min(1).max(120).refine(text => !text.includes("\0"));
export const createDocument = z.strictObject({ title: title.default("Untitled document"), content: content.optional() });
export const updateDocument = z.strictObject({
  revision: z.int().positive().max(2147483647),
  title: title.optional(),
  content: content.optional(),
}).refine(value => value.title !== undefined || value.content !== undefined);
