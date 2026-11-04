import { scholarships } from "./scholarships";
export const criteria = scholarships[0];
export type Field = "income" | "cgpa";
export function validate(field: Field, value: string): string {
  if (!value.trim()) return "This field is required.";
  if (!/^\d+(\.\d+)?$/.test(value) || !Number.isFinite(Number(value))) return "Please enter a valid number.";
  const number = Number(value);
  if (field === "cgpa" && number > 4) return "CGPA must be between 0 and 4.";
  if (field === "income" && number > 1_000_000_000) return "Income must be no more than 1,000,000,000 PKR.";
  return "";
}
export function getReasons(income: number, cgpa: number, rule: { maxIncome: number; minCgpa: number } = criteria): string[] {
  return [income > rule.maxIncome ? `Your monthly household income must be ${rule.maxIncome.toLocaleString("en-PK")} PKR or less.` : "", cgpa < rule.minCgpa ? `Your CGPA must be at least ${rule.minCgpa}.` : ""].filter(Boolean);
}
