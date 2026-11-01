"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Scholarship } from "../../lib/scholarships";
import { validate } from "../../lib/eligibility";
import { useEligibility } from "../components/eligibility-provider";
import { PageHeading, buttonStyle } from "../components/page-heading";

export default function EligibilityForm({ scholarship }: { scholarship: Scholarship }) {
  const router = useRouter();
  const { setDetails } = useEligibility();
  const [values, setValues] = useState({ income: "", cgpa: "" });
  const [errors, setErrors] = useState({ income: "", cgpa: "" });
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const incomeRef = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const nextErrors = { income: validate("income", values.income), cgpa: validate("cgpa", values.cgpa) };
    setErrors(nextErrors);
    if (nextErrors.income || nextErrors.cgpa) {
      document.getElementById(nextErrors.income ? "income" : "cgpa")?.focus(); return;
    }
    setLoading(true);
    timer.current = setTimeout(() => {
      setDetails({ income: values.income, cgpa: values.cgpa, scholarshipId: scholarship.id });
      router.push("/results");
    }, 1500);
  }

  return <>
    <PageHeading>{`Checking eligibility for: ${scholarship.name}`}</PageHeading>
    <p className="mt-4 text-sm leading-6 text-slate-600">Demonstration criteria: income at most {scholarship.maxIncome.toLocaleString("en-PK")} PKR and CGPA at least {scholarship.minCgpa}. Both must be met.</p>
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8" aria-label="Eligibility wizard">
          <form onSubmit={submit} noValidate aria-busy={loading}>
            
            <p className="mb-6 mt-2 text-sm leading-6 text-slate-600">Both fields are required. Your details stay in memory in this tab. Refreshing clears them.</p>
            <fieldset disabled={loading} className="space-y-5">
              <legend className="sr-only">Your financial and academic details</legend>
              {(["income", "cgpa"] as const).map((field) => <div key={field}>
                <label htmlFor={field} className="mb-2 block text-sm font-semibold">{field === "income" ? "Monthly Household Income (PKR)" : "CGPA (out of 4.0)"}</label>
                <input ref={field === "income" ? incomeRef : undefined} id={field} name={field} type="number" inputMode="decimal" min="0" max={field === "income" ? "1000000000" : "4"} step="any" required value={values[field]}
                  aria-invalid={!!errors[field]} aria-describedby={`${field}-hint${errors[field] ? ` ${field}-error` : ""}`}
                  className={`w-full rounded-lg border bg-white px-4 py-3 text-base disabled:bg-slate-100 ${errors[field] ? "border-red-700" : "border-slate-400"}`}
                  placeholder={field === "income" ? "e.g. 40000" : "e.g. 3.2"}
                  onKeyDown={(event) => {
                    if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key.length === 1 && !/[0-9.]/.test(event.key)) {
                      event.preventDefault(); setErrors(previous => ({ ...previous, [field]: "Please enter a valid number." }));
                    }
                  }}
                  onPaste={(event) => {
                    const pasted = event.clipboardData.getData("text").trim();
                    if (!/^\d+(\.\d+)?$/.test(pasted)) { event.preventDefault(); setErrors(previous => ({ ...previous, [field]: "Please enter a valid number." })); }
                  }}
                  onChange={(event) => {
                    const value = event.target.value;
                    setValues(previous => ({ ...previous, [field]: value }));
                    setErrors(previous => ({ ...previous, [field]: event.target.validity.badInput ? "Please enter a valid number." : value ? validate(field, value) : "This field is required." }));
                  }}
                  onBlur={() => setErrors(previous => ({ ...previous, [field]: previous[field] || validate(field, values[field]) }))}
                />
                <p id={`${field}-hint`} className="mt-2 text-xs leading-5 text-slate-600">{field === "income" ? "Include the total monthly income of your household. Enter digits without commas." : "Enter a number between 0 and 4. Decimals are welcome."}</p>
                {errors[field] && <p id={`${field}-error`} role="alert" className="mt-2 text-sm font-semibold text-red-800">{errors[field]}</p>}
              </div>)}
            </fieldset>
            <button type="submit" className={`${buttonStyle} mt-6`} disabled={loading || !values.income || !values.cgpa || !!errors.income || !!errors.cgpa}>{loading ? "Checking..." : "Check Eligibility"}</button>
          </form>

      <p role="status" aria-live="polite" aria-atomic="true" className="mt-3 text-sm text-slate-600">{loading ? "Checking... Comparing your details with both criteria." : ""}</p>
    </section>
    <Link href="/" className="mt-6 inline-block font-semibold underline">Back to Dashboard</Link>
  </>;
}
