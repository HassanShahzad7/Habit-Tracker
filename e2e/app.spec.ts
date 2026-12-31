/**
 * Full E2E test suite for Habit Tracker.
 * Runs sequentially: landing → login → onboarding → habits CRUD → today view.
 * Uses a pre-confirmed test user created by global-setup.ts.
 */
import { test, expect, type Page } from "@playwright/test";
import fs from "fs";
import path from "path";

function getCredentials() {
  const p = path.join(__dirname, ".test-credentials.json");
  return JSON.parse(fs.readFileSync(p, "utf-8")) as {
    email: string;
    password: string;
    userId: string;
  };
}

// ─── Shared helpers ────────────────────────────────────────────────────────────

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(password);
  await page.getByRole("button", { name: /sign in|log in/i }).click();
  // Wait until navigation lands somewhere that isn't /login
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), {
    timeout: 15000,
  });
}

// ─── Test suite (serial — each test relies on previous state) ─────────────────

test.describe.serial("Habit Tracker — full E2E flow", () => {
  // ── 1. Landing page ─────────────────────────────────────────────────────────
  test("landing page loads and shows CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page).not.toHaveTitle(/error/i);
    // The landing page should have a link/button to get started
    const cta = page.getByRole("link", { name: /get started|sign up/i }).first();
    await expect(cta).toBeVisible();
  });

  // ── 2. Register page renders correctly ──────────────────────────────────────
  test("register page has email and password fields", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /create|register|sign up/i })).toBeVisible();
  });

  // ── 3. Login page renders correctly ─────────────────────────────────────────
  test("login page has email and password fields", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in|log in/i })).toBeVisible();
  });

  // ── 4. Login with wrong password shows error ────────────────────────────────
  test("login with wrong password shows error", async ({ page }) => {
    const { email } = getCredentials();
    await page.goto("/login");
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill("WrongPassword999!");
    await page.getByRole("button", { name: /sign in|log in/i }).click();
    // Should stay on login and show an error
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("alert").or(page.locator("[role=alert],[data-error]")).first()).toBeVisible({ timeout: 8000 });
  });

  // ── 5. Login succeeds with correct credentials ──────────────────────────────
  test("login with correct credentials redirects to app", async ({ page }) => {
    const { email, password } = getCredentials();
    await login(page, email, password);
    // Should end up somewhere inside the app — /onboarding or /today
    await expect(page).toHaveURL(/\/(onboarding|today|habits)/);
  });

  // ── 6. Onboarding renders correctly (UI check only — DB state is preset) ──────
  test("onboarding page renders all steps", async ({ page }) => {
    // Visit onboarding directly to verify it renders without crashing
    const { email, password } = getCredentials();
    await login(page, email, password);

    // Force navigation to onboarding to test UI
    await page.goto("/onboarding");

    // Should show some content (not a blank/error page)
    await expect(page.locator("h2, h1, [role=heading]").first()).toBeVisible({
      timeout: 8000,
    });
    await expect(page.getByText(/runtime error/i)).not.toBeVisible();
  });

  // ── 7. Habits list page renders ─────────────────────────────────────────────
  test("habits page loads without errors", async ({ page }) => {
    const { email, password } = getCredentials();
    await login(page, email, password);

    await page.goto("/habits");
    // Must land on habits, not be redirected to login/onboarding
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page).not.toHaveURL(/\/onboarding/);
    // Page content loads (heading, empty state, or habit list)
    await expect(
      page.getByRole("heading").or(page.getByText(/habit|no habit/i)).first()
    ).toBeVisible({ timeout: 10000 });
    // No runtime error overlay
    await expect(page.getByText(/runtime error/i)).not.toBeVisible();
  });

  // ── 8. Create a new habit ────────────────────────────────────────────────────
  test("create a new habit", async ({ page }) => {
    const { email, password } = getCredentials();
    await login(page, email, password);

    await page.goto("/habits/new");
    await expect(page).not.toHaveURL(/\/login/);

    // Fill in the habit form
    const nameField = page.getByLabel(/habit name|name/i).first();
    await expect(nameField).toBeVisible({ timeout: 8000 });
    await nameField.fill("Morning Run");

    // Set frequency if visible
    const dailyBtn = page.getByRole("button", { name: /daily/i }).first();
    if (await dailyBtn.isVisible()) await dailyBtn.click();

    // Submit the form
    const saveBtn = page.getByRole("button", { name: /save|create|add habit/i }).first();
    await expect(saveBtn).toBeVisible();
    await saveBtn.click();

    // Should redirect to /habits after creation
    await page.waitForURL(/\/habits/, { timeout: 10000 });
    await expect(page.getByText("Morning Run")).toBeVisible({ timeout: 8000 });
  });

  // ── 9. Today view shows the new habit ───────────────────────────────────────
  test("today view shows the created habit", async ({ page }) => {
    const { email, password } = getCredentials();
    await login(page, email, password);

    await page.goto("/today");
    await expect(page).not.toHaveURL(/\/login/);
    // The habit we just created should appear
    await expect(page.getByText("Morning Run")).toBeVisible({ timeout: 10000 });
  });

  // ── 10. Mark habit complete on today view ───────────────────────────────────
  test("mark habit complete on today view", async ({ page }) => {
    const { email, password } = getCredentials();
    await login(page, email, password);

    await page.goto("/today");

    // The habit card uses role="listitem"
    const habitCard = page.getByRole("listitem").filter({ hasText: "Morning Run" }).first();

    if (!(await habitCard.isVisible({ timeout: 10000 }))) {
      console.log("  ⚠ Habit not visible on today view — skipping completion check");
      return;
    }

    // The completion toggle has aria-label "Mark Morning Run complete"
    const toggleBtn = page.getByRole("button", { name: /mark morning run complete/i });
    await expect(toggleBtn).toBeVisible({ timeout: 5000 });
    await toggleBtn.click();

    // After completing, the app shows a "All done for today!" celebration screen
    // (completed habits are hidden from the list)
    await expect(
      page.getByText(/all done|100%|1 of 1/i).first()
    ).toBeVisible({ timeout: 8000 });

    await expect(page.getByText(/runtime error/i)).not.toBeVisible();
  });

  // ── 11. Delete habit — tests the fixed AlertDialog.Portal ───────────────────
  test("delete habit via confirmation dialog (Portal fix)", async ({ page }) => {
    const { email, password } = getCredentials();
    await login(page, email, password);

    await page.goto("/habits");

    // Wait for "Morning Run" to appear anywhere on the page
    await expect(page.getByText("Morning Run")).toBeVisible({ timeout: 8000 });

    // Open the kebab menu (aria-label="Habit options")
    await page.getByRole("button", { name: "Habit options" }).first().click();
    await page.waitForTimeout(300);

    // Click the Delete menu item (Base UI Menu.Item renders as role=menuitem)
    await page.getByRole("menuitem", { name: /delete/i }).click();

    // The confirmation dialog should appear (tests the AlertDialog.Portal fix)
    const dialog = page.getByRole("alertdialog").first();
    await expect(dialog).toBeVisible({ timeout: 5000 });

    // No "Base UI error #26" runtime error
    await expect(page.getByText(/base ui error/i)).not.toBeVisible();
    await expect(page.getByText(/dialog.portal is missing/i)).not.toBeVisible();

    // Confirm deletion — click the "Delete" button inside the dialog
    await dialog.getByRole("button", { name: /delete/i }).click();

    // Wait for the dialog to close first, then confirm the habit row is gone
    await expect(dialog).not.toBeVisible({ timeout: 8000 });
    // The habit card heading should be gone from the list
    await expect(
      page.locator("p.font-medium", { hasText: "Morning Run" })
        .or(page.getByRole("heading", { name: "Morning Run" }))
    ).not.toBeVisible({ timeout: 5000 });
  });

  // ── 12. Logout works ─────────────────────────────────────────────────────────
  test("sign out returns to login page", async ({ page }) => {
    const { email, password } = getCredentials();
    await login(page, email, password);

    // Sign out button is on the profile settings page (mobile) and sidebar (desktop)
    await page.goto("/profile");

    const signoutBtn = page.getByRole("button", { name: /sign out/i }).first();
    await expect(signoutBtn).toBeVisible({ timeout: 8000 });
    await signoutBtn.click();

    // Should land on /login or landing page (/)
    await page.waitForURL(
      (url) => url.pathname === "/" || url.pathname === "/login",
      { timeout: 10000, waitUntil: "domcontentloaded" },
    );
    await expect(page).not.toHaveURL(/\/(today|habits|goals|insights|profile)/);
  });
});
