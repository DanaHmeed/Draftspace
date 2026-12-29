import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test("reject invalid input, import a draft, edit it and reopen it", async ({
  page,
}) => {
  const [owner] = JSON.parse(readFileSync(".env.reviewers", "utf8"));
  await page.goto("/login");
  await page.getByLabel("Email address").fill(owner.email);
  await page.locator("#password").fill(owner.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const upload = page.getByRole("button", { name: "Import .txt" });
  await expect(upload).toBeEnabled();
  let creates = 0;
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/api/documents")) creates++;
  });
  async function choose(name: string, text: string) {
    const chooser = page.waitForEvent("filechooser");
    await upload.click();
    await (
      await chooser
    ).setFiles({ name, mimeType: "text/plain", buffer: Buffer.from(text) });
  }
  await choose("bad.txt", "  ");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("no text");
  expect(creates).toBe(0);
  const title = "Field notes " + Date.now();
  await choose(title + ".txt", "Café\r\n\r\n<em>Literal text</em>");
  await expect(page.getByLabel("Document title")).toHaveValue(title);
  expect(creates).toBe(1);
  const editor = page.getByLabel("Document content");
  await expect(editor.locator("p")).toHaveText([
    "Café",
    "",
    "<em>Literal text</em>",
  ]);
  await editor.locator("p").last().click();
  await page.keyboard.press("End");
  await page.keyboard.type(" edited");
  await expect(page.getByRole("status")).toHaveText("Saved");
  await page.getByLabel("Back to documents").click();
  await page.getByText(title, { exact: true }).click();
  await expect(editor.locator("p")).toHaveText([
    "Café",
    "",
    "<em>Literal text</em> edited",
  ]);
});
