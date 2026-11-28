import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/eligibility");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

const success = "You meet the demo criteria";
const failure = "You did not meet the demo criteria";
const scope = "This check covers two criteria only (income and CGPA) and uses demo data. It is not an official eligibility decision.";
const incomeReason = "Monthly household income: you entered 60,000 PKR; the demo threshold is 50,000 PKR or less.";
const cgpaReason = "CGPA: you entered 2.4; the demo threshold is 2.5 or higher.";

test("happy path, processing delay, result announcement and reset", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Check Eligibility" })).toBeDisabled();
  await page.getByLabel("Monthly Household Income (PKR)").fill("40000");
  await page.getByLabel("CGPA (out of 4.0)").fill("3.2");
  const start = Date.now();
  await page.getByRole("button", { name: "Check Eligibility" }).click();
  await expect(page.getByRole("button", { name: "Checking...", exact: true })).toBeDisabled();
  const result = page.getByRole("heading", { name: success });
  await expect(result).toBeVisible();
  expect(Date.now() - start).toBeGreaterThanOrEqual(1500);
  await expect(result).toBeFocused();
  await expect(page.locator('[aria-live="polite"]')).toContainText(success);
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
  { income: "60000", cgpa: "3.2", reasons: [incomeReason] },
  { income: "40000", cgpa: "2.4", reasons: [cgpaReason] },
  { income: "60000", cgpa: "2.4", reasons: [incomeReason, cgpaReason] },
  { income: "50000", cgpa: "2.5", reasons: [] },
  { income: "0", cgpa: "4", reasons: [] },
]) test(`criteria: ${scenario.income} / ${scenario.cgpa}`, async ({ page }) => {
  await page.getByLabel("Monthly Household Income (PKR)").fill(scenario.income);
  await page.getByLabel("CGPA (out of 4.0)").fill(scenario.cgpa);
  await page.getByRole("button", { name: "Check Eligibility" }).click();
  await expect(page.getByRole("heading", { name: scenario.reasons.length ? failure : success })).toBeVisible();
  await expect(page.locator("h1 + p")).toHaveText(scope);
  const reasons = page.getByRole("list").getByRole("listitem");
  if (scenario.reasons.length) {
    await expect(page.getByRole("heading", { name: "Criteria you did not meet" })).toBeVisible();
    await expect(reasons).toHaveText(scenario.reasons);
  } else {
    await expect(reasons).toHaveCount(0);
  }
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
  await income.fill("-");
  await expect(page.getByText("Please enter a valid number.")).toBeVisible();
  await income.fill("");
  await income.pressSequentially("50,000");
  await expect(income).toHaveValue("50000");
  await expect(page.getByRole("alert").filter({ hasText: "Please enter a valid number." })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Check Eligibility" })).toBeEnabled();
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
  await expect(page.getByRole("textbox")).toHaveCount(0);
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
  await expect(page.getByRole("heading", { name: success })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Your details are needed" })).toBeFocused();
});

for (const scholarship of [
  { id: "student-support", name: "Student Support Scholarship", income: "75000", cgpa: "2.75", low: "2.7", high: "75001" },
  { id: "academic-excellence", name: "Academic Excellence Scholarship", income: "100000", cgpa: "3.5", low: "3.4", high: "100001" },
]) {
  for (const eligible of [true, false]) test(`${scholarship.id}: ${eligible ? "boundary passes" : "both criteria fail"}`, async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Scholarship Dashboard" })).toBeFocused();
    await page.getByRole("link", { name: `Check Eligibility for ${scholarship.name}`, exact: true }).click();
    await expect(page).toHaveURL(`/eligibility?scholarship=${scholarship.id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Checking eligibility for: ${scholarship.name}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await page.getByLabel("Monthly Household Income (PKR)").fill(eligible ? scholarship.income : scholarship.high);
    await page.getByLabel("CGPA (out of 4.0)").fill(eligible ? scholarship.cgpa : scholarship.low);
    await page.getByRole("button", { name: "Check Eligibility", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(eligible ? success : failure);
    await expect(page.getByText(`Results for: ${scholarship.name}`, { exact: true })).toBeVisible();
    if (!eligible) {
      await expect(page.getByRole("listitem").nth(1)).toHaveText(`CGPA: you entered ${scholarship.low}; the demo threshold is ${scholarship.cgpa} or higher.`);
      await expect(page.getByRole("listitem").first()).toContainText("Monthly household income");
    }

    const wizard = `/eligibility?scholarship=${scholarship.id}`;
    const income = page.getByLabel("Monthly Household Income (PKR)");
    const cgpa = page.getByLabel("CGPA (out of 4.0)");
    await page.goBack();
    await expect(page).toHaveURL(wizard);
    await expect(income).toHaveValue(eligible ? scholarship.income : scholarship.high);
    await expect(cgpa).toHaveValue(eligible ? scholarship.cgpa : scholarship.low);
    await page.getByRole("button", { name: "Check Eligibility", exact: true }).click();
    await page.getByRole("link", { name: "Edit details" }).click();
    await expect(page).toHaveURL(wizard);
    await expect(income).toHaveValue(eligible ? scholarship.income : scholarship.high);
    await expect(cgpa).toHaveValue(eligible ? scholarship.cgpa : scholarship.low);
    await page.reload();
    await expect(income).toHaveValue(eligible ? scholarship.income : scholarship.high);
    await expect(cgpa).toHaveValue(eligible ? scholarship.cgpa : scholarship.low);
    await page.getByRole("button", { name: "Check Eligibility", exact: true }).click();
    await expect(page.getByRole("heading", { name: eligible ? success : failure })).toBeVisible();
    await page.getByRole("link", { name: "Back to Dashboard" }).click();
    await page.getByRole("link", { name: `Check Eligibility for ${scholarship.name}`, exact: true }).click();
    await expect(income).toHaveValue("");
    await expect(cgpa).toHaveValue("");
  });
}
test("unknown scholarship does not silently check a different award", async ({ page }) => {
  await page.goto("/eligibility?scholarship=unknown");
  await expect(page.getByRole("heading", { name: "Scholarship not found" })).toBeFocused();
  await expect(page.getByRole("textbox")).toHaveCount(0);
});
