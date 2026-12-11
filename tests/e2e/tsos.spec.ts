import { expect, test } from "@playwright/test";

test.describe("TONY STARK OS Frontend", () => {
  test("completes boot and onboarding, manages windows & assistant profiles, persists state, and supports mobile layout", async ({
    page,
    request,
  }) => {
    test.setTimeout(60_000);
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/");

    // 1. Boot sequence (skip if still visible, or let 1.8s boot transition naturally)
    const skipBoot = page.getByRole("button", { name: /Skip Boot/i });
    const onboarding = page.getByRole("dialog", { name: /TONY STARK OS Onboarding/i });
    await Promise.race([
      skipBoot.click({ timeout: 2500 }).catch(() => undefined),
      onboarding.waitFor({ state: "visible", timeout: 5000 }),
    ]);

    // 2. 8-Step Onboarding
    await expect(onboarding.getByRole("heading", { name: /Welcome to TONY STARK OS/i })).toBeVisible();
    await onboarding.getByRole("button", { name: /Continue/i }).click(); // -> Step 2 (Profile)
    await expect(onboarding.getByRole("heading", { name: /Create your local profile/i })).toBeVisible();
    await onboarding.getByRole("button", { name: /Continue/i }).click(); // -> Step 3 (Voice Gender)
    await expect(onboarding.getByRole("heading", { name: /Select preferred AI voice gender/i })).toBeVisible();
    await onboarding.getByRole("button", { name: /Female Voice Profiles/i }).click();
    await onboarding.getByRole("button", { name: /Continue/i }).click(); // -> Step 4 (Voice Profile)
    await expect(onboarding.getByRole("heading", { name: /Select Female AI voice profile/i })).toBeVisible();
    await expect(onboarding.getByRole("button", { name: /FRIDAY/i })).toBeVisible();
    await expect(onboarding.getByRole("button", { name: /EDITH/i })).toBeVisible();
    await onboarding.getByRole("button", { name: /FRIDAY/i }).click();
    await onboarding.getByRole("button", { name: /Continue/i }).click(); // -> Step 5 (Custom Name)
    await expect(onboarding.getByRole("heading", { name: /Customize assistant name/i })).toBeVisible();
    await onboarding.getByPlaceholder("JARVIS").fill("ALEX");
    await onboarding.getByRole("button", { name: /Continue/i }).click(); // -> Step 6 (Language)
    await expect(onboarding.getByRole("heading", { name: /Language and form of address/i })).toBeVisible();
    await onboarding.getByRole("button", { name: /Continue/i }).click(); // -> Step 7 (Theme & Wallpaper)
    await expect(onboarding.getByRole("heading", { name: /Theme and spatial wallpaper/i })).toBeVisible();
    await onboarding.getByRole("button", { name: /light Mode/i }).click();
    await onboarding.getByRole("button", { name: /Continue/i }).click(); // -> Step 8 (Review)
    await expect(onboarding.getByRole("heading", { name: /Enter your TSOS desktop/i })).toBeVisible();
    await expect(onboarding.getByText(/ALEX · Voice: FRIDAY/)).toBeVisible();
    await expect(onboarding.getByText(/Hey ALEX/)).toBeVisible();
    await onboarding.getByRole("button", { name: /Enter Desktop/i }).click();

    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // 2b. Verify Center ARC Reactor is rendered and opens Assistant on click
    const centerReactor = page.getByRole("button", {
      name: /Open ALEX Assistant from Center ARC Reactor/i,
    });
    await expect(centerReactor).toBeVisible();
    await centerReactor.click();
    const reactorOpenedAi = page.getByRole("region", { name: "JARVIS AI" });
    await expect(reactorOpenedAi).toBeVisible();
    await reactorOpenedAi.getByRole("button", { name: "Close window JARVIS AI" }).click();
    await expect(reactorOpenedAi).toBeHidden();

    // 2c. Verify Interactive Background toggle in Control Center
    await page.getByRole("button", { name: "Open Control Center" }).click();
    const bgToggle = page.getByRole("switch", { name: /Interactive Background/i });
    await expect(bgToggle).toBeChecked();
    await bgToggle.click();
    await expect(bgToggle).not.toBeChecked();
    await bgToggle.click();
    await page.keyboard.press("Escape");

    // 3. Dock & Window Manager (Open, Drag, Resize, Close)
    await page.getByRole("button", { name: "Open Smart Notes", exact: true }).click();
    const notesWin = page.getByRole("region", { name: "Smart Notes" });
    await expect(notesWin).toBeVisible();
    await notesWin.getByRole("button", { name: "Close Smart Notes", exact: true }).click();
    await expect(notesWin).toBeHidden();

    await page.keyboard.press("Control+k");
    const spotlight = page.getByRole("dialog", { name: /Universal Spotlight Search/i });
    await expect(spotlight).toBeVisible();
    await page.getByPlaceholder(/Search apps, files/i).fill("Calculator");
    await page.keyboard.press("Enter");
    await expect(spotlight).toBeHidden();

    const calcWin = page.getByRole("region", { name: "Calculator" });
    await expect(calcWin).toBeVisible();
    await page.waitForTimeout(250);

    const initialBox = await calcWin.boundingBox();
    expect(initialBox).not.toBeNull();
    if (initialBox) {
      await page.mouse.move(initialBox.x + initialBox.width / 2, initialBox.y + 18);
      await page.mouse.down();
      await page.mouse.move(initialBox.x + initialBox.width / 2 + 80, initialBox.y + 50, {
        steps: 8,
      });
      await page.mouse.up();
      const movedBox = await calcWin.boundingBox();
      expect(movedBox!.x).toBeGreaterThan(initialBox.x + 20);
    }

    // 4. Assistant Voice Profiles & Independent Name + Local Command
    await page.getByRole("button", { name: "Open JARVIS AI", exact: true }).click();
    const aiWin = page.getByRole("region", { name: "JARVIS AI" });
    await expect(aiWin).toBeVisible();
    await aiWin.getByRole("button", { name: /Voice & AI/i }).click();
    await expect(aiWin.getByPlaceholder("JARVIS (default)")).toHaveValue("ALEX");
    await aiWin.getByRole("button", { name: /^male Voices$/i }).click();
    await aiWin.getByRole("button", { name: /ULTRON/i }).click();
    await expect(aiWin.getByPlaceholder("JARVIS (default)")).toHaveValue("ALEX");

    await aiWin.getByRole("button", { name: "Console", exact: true }).click();
    await aiWin.getByPlaceholder(/Message ALEX/i).fill("Switch to dark theme");
    await aiWin.getByRole("button", { name: /Send message/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    // 5. Persistence across reload
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByRole("region", { name: "Calculator" })).toBeVisible();

    // 6. Honest Unconfigured Status in STARK Connect
    await page.keyboard.press("Control+k");
    await page.getByPlaceholder(/Search apps, files/i).fill("STARK Connect");
    await page.keyboard.press("Enter");
    const connectWin = page.getByRole("region", { name: "STARK Connect" });
    await expect(connectWin).toBeVisible();
    await expect(connectWin.getByText(/Not Configured/i).first()).toBeVisible();

    // 7. Mobile Responsiveness (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Home", exact: true }).click();
    await expect(page.getByRole("heading", { name: "TONY STARK OS" })).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);

    // 8. Health API
    const health = await request.get("/api/health");
    expect(health.ok()).toBe(true);
    const body = (await health.json()) as { status: string; phase: string };
    expect(body.status).toBe("ok");
    expect(body.phase).toBe("phase-1-frontend");

    expect(pageErrors).toEqual([]);
  });
});
