import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => { await page.goto("/eligibility"); });

test("happy path, processing delay, result announcement and reset", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Check Eligibility" })).toBeDisabled();
  await page.getByLabel("Monthly Household Income (PKR)").fill("40000");
  await page.getByLabel("CGPA (out of 4.0)").fill("3.2");
  const start = Date.now();
  await page.getByRole("button", { name: "Check Eligibility" }).click();
  await expect(page.getByRole("button", { name: "Checking...", exact: true })).toBeDisabled();
  const result = page.getByRole("heading", { name: "You likely qualify for the HEC Need-Based Scholarship!" });
  await expect(result).toBeVisible();
  expect(Date.now() - start).toBeGreaterThanOrEqual(1500);
  await expect(result).toBeFocused();
  await expect(page.locator('[aria-live="polite"]')).toContainText("You likely qualify");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("link", { name: "Back to Dashboard" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Scholarship Dashboard" })).toBeFocused();
  await page.getByRole("link", { name: "Check Eligibility for HEC Need-Based Scholarship", exact: true }).click();
  await expect(page).toHaveURL("/eligibility");
  await expect(page.getByLabel("Monthly Household Income (PKR)")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Check Eligibility" })).toBeDisabled();
});

for (const scenario of [
  { income: "60000", cgpa: "3.2", reasons: ["Your monthly household income must be 50,000 PKR or less."] },
  { income: "40000", cgpa: "2.4", reasons: ["Your CGPA must be at least 2.5."] },
  { income: "60000", cgpa: "2.4", reasons: ["Your monthly household income must be 50,000 PKR or less.", "Your CGPA must be at least 2.5."] },
  { income: "50000", cgpa: "2.5", reasons: [] },
  { income: "0", cgpa: "4", reasons: [] },
]) test(`criteria: ${scenario.income} / ${scenario.cgpa}`, async ({ page }) => {
  await page.getByLabel("Monthly Household Income (PKR)").fill(scenario.income);
  await page.getByLabel("CGPA (out of 4.0)").fill(scenario.cgpa);
  await page.getByRole("button", { name: "Check Eligibility" }).click();
  await expect(page.getByRole("heading", { name: scenario.reasons.length ? "You do not qualify." : "You likely qualify for the HEC Need-Based Scholarship!" })).toBeVisible();
  for (const reason of scenario.reasons) await expect(page.getByText(`Reason: ${reason}`, { exact: true })).toBeVisible();
});

test("letters, ranges, error associations and recovery", async ({ page }) => {
  const income = page.getByLabel("Monthly Household Income (PKR)");
  await income.pressSequentially("abc");
  await expect(page.getByText("Please enter a valid number.")).toBeVisible();
  await expect(income).toHaveAttribute("aria-describedby", "income-hint income-error");
  await income.fill("40000");
  await page.getByLabel("CGPA (out of 4.0)").fill("4.1");
  await expect(page.getByText("CGPA must be between 0 and 4.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Check Eligibility" })).toBeDisabled();
  await page.getByLabel("CGPA (out of 4.0)").fill("3.2");
  await expect(page.getByRole("button", { name: "Check Eligibility" })).toBeEnabled();
  await income.fill("-1");
  await expect(page.getByText("Please enter a valid number.")).toBeVisible();
});

test("keyboard order, visible focus, mobile layout and accessibility", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.keyboard.press("Tab");
  const income = page.getByLabel("Monthly Household Income (PKR)");
  await expect(income).toBeFocused();
  expect(await income.evaluate(el => getComputedStyle(el).outlineStyle)).toBe("solid");
  await page.keyboard.type("40000");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("CGPA (out of 4.0)")).toBeFocused();
  await page.keyboard.type("3.2");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Check Eligibility" })).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});


test("dashboard separates the scholarship list from the form", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.getByRole("spinbutton")).toHaveCount(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("link", { name: "Check Eligibility for HEC Need-Based Scholarship", exact: true }).click();
  await expect(page).toHaveURL("/eligibility");
  await expect(page.getByRole("heading", { name: "Checking eligibility for: HEC Need-Based Scholarship" })).toBeFocused();
});

test("direct results and refresh recover without inventing eligibility", async ({ page }) => {
  await page.goto("/results");
  await expect(page.getByRole("heading", { name: "Your details are needed" })).toBeFocused();
  await page.getByRole("link", { name: "Go to Eligibility Wizard" }).click();
  await page.getByLabel("Monthly Household Income (PKR)").fill("40000");
  await page.getByLabel("CGPA (out of 4.0)").fill("3.2");
  await page.getByRole("button", { name: "Check Eligibility" }).click();
  await expect(page).toHaveURL("/results");
  await expect(page.getByRole("heading", { name: "You likely qualify for the HEC Need-Based Scholarship!" })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Your details are needed" })).toBeFocused();
});

for (const scholarship of [
  { id: "student-support", name: "Student Support Scholarship", income: "75000", cgpa: "2.75", low: "2.7", high: "75001" },
  { id: "academic-excellence", name: "Academic Excellence Scholarship", income: "100000", cgpa: "3.5", low: "3.4", high: "100001" },
]) {
  for (const eligible of [true, false]) test(`${scholarship.id}: ${eligible ? "boundary passes" : "both criteria fail"}`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: `Check Eligibility for ${scholarship.name}`, exact: true }).click();
    await expect(page).toHaveURL(`/eligibility?scholarship=${scholarship.id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Checking eligibility for: ${scholarship.name}`);
    await page.getByLabel("Monthly Household Income (PKR)").fill(eligible ? scholarship.income : scholarship.high);
    await page.getByLabel("CGPA (out of 4.0)").fill(eligible ? scholarship.cgpa : scholarship.low);
    await page.getByRole("button", { name: "Check Eligibility", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(eligible ? `You likely qualify for the ${scholarship.name}!` : "You do not qualify.");
    await expect(page.getByText(`Results for: ${scholarship.name}`, { exact: true })).toBeVisible();
    if (!eligible) {
      await expect(page.getByText(`Reason: Your CGPA must be at least ${scholarship.cgpa}.`, { exact: true })).toBeVisible();
      await expect(page.getByText(/Reason: Your monthly household income/)).toBeVisible();
    }
  });
}
test("unknown scholarship does not silently check a different award", async ({ page }) => {
  await page.goto("/eligibility?scholarship=unknown");
  await expect(page.getByRole("heading", { name: "Scholarship not found" })).toBeFocused();
  await expect(page.getByRole("spinbutton")).toHaveCount(0);
});
