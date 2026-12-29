import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test("create, format, save and reopen a reviewer draft", async ({ page }) => {
  const [owner] = JSON.parse(readFileSync(".env.reviewers", "utf8"));
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await page.getByLabel("Email address").fill(owner.email);
  await page.locator("#password").fill(owner.password);
  await button("Sign in").click();
  await expect(button("New document")).toBeEnabled();
  const title = "Editorial meeting notes";
  const existing = page.getByRole("link", { name: new RegExp(title) }).first();
  await button("New document").click();
  const editor = page.getByRole("textbox", { name: "Document content" });
  await expect(editor).toBeVisible();
  await page.getByLabel("Document title").fill(title);
  await editor.fill("Editorial meeting");
  await page.getByLabel("Text style").selectOption("1");
  await editor.press("End");
  await editor.press("Enter");
  await button("Bold").click();
  await page.keyboard.type("Next steps");
  await button("Bold").click();
  await editor.press("Enter");
  await button("Bulleted list").click();
  await page.keyboard.type("Review the draft");
  await expect(page.getByRole("status")).toHaveText("Saved");
  await page.reload();
  await expect(editor.locator("h1")).toHaveText("Editorial meeting");
  await expect(editor.locator("strong")).toHaveText("Next steps");
  await expect(editor.locator("li")).toHaveText("Review the draft");
  await page.setViewportSize({ width: 375, height: 812 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await page.getByLabel("Back to documents").click();
  await expect(existing).toBeVisible();
  await button("Sign out").click();
  await expect(button("Sign in")).toBeVisible();
});
