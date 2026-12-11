import { expect, test } from "@playwright/test";
import { APP_REGISTRY } from "../../src/features/desktop/app-registry";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip Onboarding" }).click();
});

test("each registered application opens from the launcher and closes", async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const app of APP_REGISTRY) {
    await page.keyboard.press("Alt+l");
    const launcher = page.getByRole("dialog", { name: "TSOS Application Launcher" });
    await launcher.getByPlaceholder("Filter applications...").fill(app.title);
    await launcher.getByRole("button", { name: app.title, exact: true }).last().click();
    const frame = page.getByRole("region", { name: app.title, exact: true });
    await expect(frame).toBeVisible();
    await expect(frame.locator("[data-app-content]")).not.toBeEmpty();
    await expect(frame.getByLabel("Loading app")).toHaveCount(0);
    if (app.id === "studio") await expect(frame.locator(".monaco-editor").first()).toBeVisible();
    await expect(frame.getByText("This app could not open")).toHaveCount(0);
    await frame.getByRole("button", { name: `Close window ${app.title}`, exact: true }).click();
    await expect(frame).toBeHidden();
  }
  expect(errors).toEqual([]);
});

test("a note created in the assistant opens in Notes through Spotlight", async ({ page }) => {
  await page.getByRole("button", { name: "Open JARVIS AI", exact: true }).click();
  const assistant = page.getByRole("region", { name: "JARVIS AI" });
  await assistant.getByPlaceholder(/Message JARVIS/).fill("Create note: Systems review");
  await assistant.getByPlaceholder(/Message JARVIS/).press("Enter");
  await expect(assistant.getByText("Created note: Systems review", { exact: true })).toBeVisible();
  await page.keyboard.press("Control+k");
  await page.getByPlaceholder(/Search apps, files/).fill("Systems review");
  await page.keyboard.press("Enter");
  const notes = page.getByRole("region", { name: "Smart Notes" });
  await expect(notes.locator('input[value="Systems review"]')).toBeVisible();
});

test("calculator state survives minimizing and switching workspaces", async ({ page }) => {
  await page.keyboard.press("Control+k");
  await page.getByPlaceholder(/Search apps, files/).fill("Calculator");
  await page.keyboard.press("Enter");
  const calculator = page.getByRole("region", { name: "Calculator", exact: true });
  for (const key of ["7", "×", "8", "="]) {
    await calculator.getByRole("button", { name: key, exact: true }).click();
  }
  await expect(calculator.getByText("56", { exact: true })).toBeVisible();
  await page.keyboard.press("Alt+m");
  await expect(calculator).toBeHidden();
  await page.getByRole("button", { name: "Open Calculator", exact: true }).click();
  await page.keyboard.press("Control+2");
  await expect(calculator).toBeHidden();
  await page.keyboard.press("Control+1");
  await expect(calculator.getByText("56", { exact: true })).toBeVisible();
});
