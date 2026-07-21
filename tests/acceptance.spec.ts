import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear());
});

// AC: Entering an idea and clicking Generate returns a structured spec card
// with all four sections populated (FR3, FR4).
test("generating a spec renders pitch, features, screens, and stack", async ({
  page,
}) => {
  await page.goto("/");

  await page
    .getByTestId("idea-input")
    .fill("A tool that turns a podcast episode into a blog post.");
  await page.getByTestId("generate-button").click();

  const card = page.getByTestId("spec-card");
  await expect(card).toBeVisible({ timeout: 15_000 });

  await expect(page.getByTestId("spec-pitch")).not.toBeEmpty();

  const featureItems = page.getByTestId("spec-feature-item");
  expect(await featureItems.count()).toBeGreaterThanOrEqual(3);

  const screenItems = page.getByTestId("spec-screen-item");
  expect(await screenItems.count()).toBeGreaterThan(0);

  const stackItems = page.getByTestId("spec-stack-item");
  expect(await stackItems.count()).toBeGreaterThan(0);
});

// AC: Clicking a preset fills the input with its example text (FR2).
test("clicking a preset fills the idea input", async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("preset-button-0").click();

  const value = await page.getByTestId("idea-input").inputValue();
  expect(value.length).toBeGreaterThan(0);
  expect(value.toLowerCase()).toContain("meal");
});

// AC: With no AI key present, submitting still renders a "sample"-badged
// spec — no error or blank screen (FR7).
test("submitting with no AI key configured renders a sample-badged spec, not an error", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByTestId("idea-input").fill("A community garden scheduler.");
  await page.getByTestId("generate-button").click();

  const card = page.getByTestId("spec-card");
  await expect(card).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("spec-badge")).toContainText(/sample/i);
  await expect(page.getByTestId("spec-pitch")).not.toBeEmpty();
  await expect(page.getByText(/error/i)).toHaveCount(0);
});

// AC: The Copy button places well-formed markdown of the spec on the
// clipboard (FR6).
test("copy button places well-formed markdown on the clipboard", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");

  await page.getByTestId("idea-input").fill("A shared grocery list app.");
  await page.getByTestId("generate-button").click();
  await expect(page.getByTestId("spec-card")).toBeVisible({
    timeout: 15_000,
  });

  await page.getByTestId("copy-button").click();

  await expect
    .poll(async () => page.evaluate(() => navigator.clipboard.readText()))
    .toMatch(/^# .+/);

  const clipboardText = await page.evaluate(() =>
    navigator.clipboard.readText(),
  );
  expect(clipboardText).toContain("## Features");
  expect(clipboardText).toContain("## Screens");
  expect(clipboardText).toContain("## Tech Stack");
  expect(clipboardText).toContain("- ");
});

// AC: The page is usable and correctly laid out from ~375px mobile to
// desktop.
test("layout is usable from mobile (375px) to desktop widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");

  await expect(page.getByTestId("idea-input")).toBeVisible();
  await expect(page.getByTestId("preset-button-0")).toBeVisible();
  await expect(page.getByTestId("generate-button")).toBeVisible();

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByTestId("idea-input")).toBeVisible();
  await expect(page.getByTestId("preset-button-0")).toBeVisible();
  await expect(page.getByTestId("generate-button")).toBeVisible();
});

// FR5: loading state shown and button disabled while a request is in flight.
test("generate button shows a loading state and is disabled in flight", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByTestId("idea-input").fill("A tip-splitting app for trips.");
  const button = page.getByTestId("generate-button");
  await button.click();

  await expect(button).toBeDisabled();
  await expect(page.getByTestId("spec-card")).toBeVisible({
    timeout: 15_000,
  });
});
