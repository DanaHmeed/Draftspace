import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

test("reviewer can open the deployed library and read an existing draft", async ({
  page,
  baseURL,
}) => {
  const [owner, writer] = JSON.parse(readFileSync(".env.reviewers", "utf8"));
  await page.goto("/");
  expect(new URL(page.url()).origin).toBe(baseURL);
  await page.getByLabel("Email address").fill(owner.email);
  await page.locator("#password").fill(owner.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "New document" }),
  ).toBeEnabled();
  await expect(page.getByRole("button", { name: "Import .txt" })).toBeEnabled();
  await page.locator("a.entry").first().click();
  await expect(page.getByLabel("Document content")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Share", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Back to documents").click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.locator("#password")).toBeVisible();
  await page.getByLabel("Email address").fill(writer.email);
  await page.locator("#password").fill(writer.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("button", { name: "New document" })).toBeEnabled();
  const shared = page.getByRole("button", { name: /Shared with me/ });
  await shared.click();
  await expect(shared).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.locator("#password")).toBeVisible();
});
