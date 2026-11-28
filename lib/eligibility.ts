import { scholarships } from "./scholarships";
export const criteria = scholarships[0];
export type Field = "income" | "cgpa";
export function validate(field: Field, value: string): string {
  const number = Number(value);
  if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim()) || !Number.isFinite(number)) return "Please enter a valid number.";
  if (field === "cgpa" && (number < 0 || number > 4)) return "CGPA must be between 0 and 4.";
  if (field === "income" && number < 0) return "Income must be 0 PKR or more.";
  if (field === "income" && number > 1_000_000_000) return "Income must be no more than 1,000,000,000 PKR.";
  return "";
}
export function getReasons(income: number, cgpa: number, rule: { maxIncome: number; minCgpa: number } = criteria): string[] {
  const formatIncome = (value: number) => value.toLocaleString("en-PK", { maximumFractionDigits: 20 });
  return [
    income > rule.maxIncome ? `Monthly household income: you entered ${formatIncome(income)} PKR; the demo threshold is ${formatIncome(rule.maxIncome)} PKR or less.` : "",
    cgpa < rule.minCgpa ? `CGPA: you entered ${cgpa}; the demo threshold is ${rule.minCgpa} or higher.` : "",
  ].filter(Boolean);
}
