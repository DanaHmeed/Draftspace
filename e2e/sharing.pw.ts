import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

test("owner grants and revokes editing across two authenticated sessions", async ({
  page,
  browser,
  baseURL,
}) => {
  const accounts = JSON.parse(readFileSync(".env.reviewers", "utf8"));
  const writer = await browser.newPage({ baseURL });
  async function login(p: Page, index: number) {
    await p.goto("/login");
    await p.getByLabel("Email address").fill(accounts[index].email);
    await p.locator("#password").fill(accounts[index].password);
    await p.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(p.getByRole("button", { name: "New document" })).toBeEnabled();
  }
  await Promise.all([login(page, 0), login(writer, 1)]);
  const title = "Shared review " + Date.now();
  const create = await page.request.post("/api/documents", { data: { title } });
  expect(create.status()).toBe(201);
  const { id } = await create.json();
  const api = "/api/documents/" + id;
  const doc = "/documents/" + id;
  expect((await writer.request.get(api)).status()).toBe(404);
  await page.goto(doc);
  const share = page.getByRole("button", { name: "Share", exact: true });
  await share.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Writer’s email").fill(accounts[1].email);
  await dialog.getByText("Grant access").click();
  const revoke = dialog.getByRole("button", { name: /Revoke access/ });
  await expect(revoke).toBeEnabled();
  await writer.getByRole("button", { name: /Shared with me/ }).click();
  await writer.getByText(title).click();
  await expect(writer.getByLabel("Document title")).toHaveAttribute(
    "readonly",
    "",
  );
  await expect(
    writer.getByRole("button", { name: "Share", exact: true }),
  ).toHaveCount(0);
  expect(
    (
      await writer.request.patch(api, {
        data: { title: "Forbidden", revision: 1 },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await writer.request.post(api + "/shares", {
        data: { email: accounts[0].email },
      })
    ).status(),
  ).toBe(403);
  await writer
    .getByLabel("Document content")
    .fill("Reviewed by a second writer.");
  await expect(writer.getByRole("status")).toHaveText("Saved");
  await page.reload();
  await expect(page.getByLabel("Document content")).toContainText(
    "Reviewed by a second writer.",
  );
  await share.click();
  await revoke.click();
  await expect(dialog.getByText("Only you have access.")).toBeVisible();
  expect((await writer.request.get(api)).status()).toBe(404);
  expect(
    (
      await writer.request.patch(api, {
        data: {
          revision: 2,
          content: { type: "doc", content: [{ type: "paragraph" }] },
        },
      })
    ).status(),
  ).toBe(404);
  await writer.close();
});
