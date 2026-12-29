export const maxBytes = 256 * 1024;
// Bound paragraph count independently of bytes to keep the editor responsive.
export const maxLines = 10000;

export async function importText(file: File) {
  if (!/\.txt$/i.test(file.name)) throw new Error("Choose a .txt file.");
  if (file.size > maxBytes) throw new Error("Choose a file up to 256 KiB.");

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(
      await file.arrayBuffer(),
    );
  } catch {
    throw new Error(
      "Could not read this file. Save it as UTF-8 plain text and try again.",
    );
  }
  if (!text.trim()) throw new Error("This file contains no text.");
  if (/[\p{Cc}]/u.test(text.replace(/[\r\n\t]/g, ""))) {
    throw new Error(
      "This file contains unsupported control characters. Choose plain text.",
    );
  }
  const lines = text.split(/\r\n?|\n/, maxLines + 1);
  if (lines.length > maxLines)
    throw new Error("Choose a file with up to 10,000 lines.");
  const name = file.name.slice(0, -4).trim();
  const title = name
    .slice(0, 120)
    .replace(/[\uD800-\uDBFF]$/, "")
    .trim();

  return {
    title: title || "Untitled document",
    content: {
      type: "doc",
      content: lines.map((line) =>
        line
          ? { type: "paragraph", content: [{ type: "text", text: line }] }
          : { type: "paragraph" },
      ),
    },
  };
}
