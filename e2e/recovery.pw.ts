import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.use({ viewport: { width: 375, height: 812 } });
test("empty mobile library, failed save, retry and conflict recovery", async ({
  page,
}) => {
  const id = "c9342c62-c700-4f2d-bfc1-454bc89ed591";
  let writes = 0;
  await page.route("**/api/documents", (route) =>
    route.fulfill({ json: { documents: [], userId: "owner" } }),
  );
  await page.route("**/api/documents/" + id, (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({
        json: {
          id,
          title: "Long document name ".repeat(5),
          isOwner: true,
          revision: 1,
          content: { type: "doc", content: [{ type: "paragraph" }] },
        },
      });
    writes++;
    if (writes === 1) return route.abort();
    if (writes === 2)
      return route.fulfill({ json: { revision: 2, title: "Recovered" } });
    return route.fulfill({
      status: 409,
      json: { error: { message: "Conflict" } },
    });
  });
  await page.goto("/documents");
  await expect(page.getByText("Start your first draft")).toBeVisible();
  await page.getByRole("button", { name: /Shared with me/ }).click();
  await expect(page.getByText("Nothing shared yet")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await page.goto("/documents/" + id);
  const editor = page.getByLabel("Document content");
  await editor.fill("Keep my draft");
  await expect(page.getByRole("status")).toHaveText("Save failed");
  await expect(editor).toHaveText("Keep my draft");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved");
  await editor.fill("Unsaved changes");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download text" }).click();
  expect(await readFile(await (await download).path(), "utf8")).toBe(
    "Unsaved changes",
  );
  expect(writes).toBe(3);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});
