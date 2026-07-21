import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear());
});

// BYOK gate: with no key saved, the AI-gated live path is disabled (falls
// back to the sample spec) and an inline hint tells the visitor how to
// enable it.
test("with no BYOK key, the AI hint is visible and generation falls back to sample", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByTestId("ai-hint")).toBeVisible();
  await expect(page.getByTestId("ai-hint")).toContainText(/settings/i);
  await expect(page.getByTestId("ai-hint")).toContainText(/api key/i);

  await page.getByTestId("idea-input").fill("A recipe box swap app.");
  await page.getByTestId("generate-button").click();

  await expect(page.getByTestId("spec-card")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByTestId("spec-badge")).toContainText(/sample/i);
});

// BYOK happy path: once a key (here, the mock sentinel) is saved, the AI
// hint disappears and generation returns a deterministic "live" spec
// distinct from the static sample fallback — without ever calling a real
// provider.
test("with a mock BYOK key saved, the hint disappears and a live-tagged spec is generated deterministically", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "byok",
      JSON.stringify({ provider: "mock", apiKey: "test", model: "mock" }),
    );
  });
  await page.goto("/");

  await expect(page.getByTestId("ai-hint")).toHaveCount(0);

  const idea = "A tool that schedules plant watering reminders.";
  await page.getByTestId("idea-input").fill(idea);
  await page.getByTestId("generate-button").click();

  await expect(page.getByTestId("spec-card")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByTestId("spec-badge")).not.toContainText(/sample/i);
  await expect(page.getByTestId("spec-pitch")).toContainText(idea);
});

// Settings dialog: saving persists the BYOK blob, Clear wipes it.
test("settings dialog saves and clears the BYOK config in localStorage", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByTestId("settings-button").click();
  await expect(page.getByTestId("settings-dialog")).toBeVisible();

  await page.getByTestId("provider-select").selectOption("openai");
  await page.getByTestId("api-key-input").fill("sk-test-123");
  await page.getByTestId("model-select").selectOption("gpt-4o");
  await page.getByTestId("settings-save").click();

  const stored = await page.evaluate(() =>
    window.localStorage.getItem("byok"),
  );
  expect(stored).not.toBeNull();
  const parsed = JSON.parse(stored!);
  expect(parsed).toEqual({
    provider: "openai",
    apiKey: "sk-test-123",
    model: "gpt-4o",
  });

  await expect(page.getByTestId("ai-hint")).toHaveCount(0);

  await page.getByTestId("settings-button").click();
  await page.getByTestId("settings-clear").click();

  const clearedValue = await page.evaluate(() =>
    window.localStorage.getItem("byok"),
  );
  expect(clearedValue).toBeNull();
  await expect(page.getByTestId("ai-hint")).toBeVisible();
});
