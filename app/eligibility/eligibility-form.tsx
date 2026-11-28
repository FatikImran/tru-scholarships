"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Scholarship } from "../../lib/scholarships";
import { validate } from "../../lib/eligibility";
import { parseStoredSubmission, readStoredSubmission, useEligibility } from "../components/eligibility-provider";
import { PageHeading, buttonStyle } from "../components/page-heading";

// The stored submission is written before navigation in this tab.
const subscribe = () => () => {};
const emptyValues = { income: "", cgpa: "" };

export default function EligibilityForm({ scholarship }: { scholarship: Scholarship }) {
  const router = useRouter();
  const { details, saveDetails } = useEligibility();
  const stored = useSyncExternalStore(subscribe, () => readStoredSubmission(scholarship.id), () => null);
  const [draft, setDraft] = useState<Partial<typeof emptyValues>>({});
  const [touched, setTouched] = useState({ income: false, cgpa: false });
  const saved = details?.scholarshipId === scholarship.id ? details : parseStoredSubmission(stored);
  const values = { ...(saved ?? emptyValues), ...draft };
  const errors = { income: validate("income", values.income), cgpa: validate("cgpa", values.cgpa) };
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    if (errors.income || errors.cgpa) {
      setTouched({ income: true, cgpa: true });
      document.getElementById(errors.income ? "income" : "cgpa")?.focus();
      return;
    }
    setLoading(true);
    timer.current = setTimeout(() => {
      saveDetails({ income: values.income, cgpa: values.cgpa, scholarshipId: scholarship.id });
      router.push("/results");
    }, 1500);
  }

  return <>
    <PageHeading>{`Checking eligibility for: ${scholarship.name}`}</PageHeading>
    <p className="mt-4 text-sm leading-6 text-slate-600">Demonstration criteria: income at most {scholarship.maxIncome.toLocaleString("en-PK")} PKR and CGPA at least {scholarship.minCgpa}. Both must be met.</p>
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8" aria-label="Eligibility wizard">
          <form onSubmit={submit} noValidate aria-busy={loading}>
            
            <p className="mb-6 mt-2 text-sm leading-6 text-slate-600">Both fields are required. Submitted details stay in this tab so you can revise them.</p>
            <fieldset disabled={loading} className="space-y-5">
              <legend className="sr-only">Your financial and academic details</legend>
              {(["income", "cgpa"] as const).map((field) => {
                const error = touched[field] ? errors[field] : "";
                return <div key={field}>
                <label htmlFor={field} className="mb-2 block text-sm font-semibold">{field === "income" ? "Monthly Household Income (PKR)" : "CGPA (out of 4.0)"}</label>
                <input id={field} name={field} type="text" inputMode="decimal" required value={values[field]}
                  aria-invalid={!!error} aria-describedby={`${field}-hint${error ? ` ${field}-error` : ""}`}
                  className={`w-full rounded-lg border bg-white px-4 py-3 text-base disabled:bg-slate-100 ${error ? "border-red-700" : "border-slate-400"}`}
                  placeholder={field === "income" ? "e.g. 40000" : "e.g. 3.2"}
                  onChange={(event) => {
                    const raw = event.target.value;
                    const value = field === "income" ? raw.replaceAll(",", "") : raw;
                    setDraft(previous => ({ ...previous, [field]: value }));
                    setTouched(previous => ({ ...previous, [field]: true }));
                  }}
                  onBlur={() => setTouched(previous => ({ ...previous, [field]: true }))}
                />
                <p id={`${field}-hint`} className="mt-2 text-xs leading-5 text-slate-600">{field === "income" ? "Include the total monthly income of your household. Enter digits without commas." : "Enter a number between 0 and 4. Decimals are welcome."}</p>
                {error && <p id={`${field}-error`} role="alert" className="mt-2 text-sm font-semibold text-red-800">{error}</p>}
              </div>;
              })}
            </fieldset>
            <button type="submit" className={`${buttonStyle} mt-6`} disabled={loading || !!errors.income || !!errors.cgpa}>{loading ? "Checking..." : "Check Eligibility"}</button>
          </form>

      <p role="status" aria-live="polite" aria-atomic="true" className="mt-3 text-sm text-slate-600">{loading ? "Checking... Comparing your details with both criteria." : ""}</p>
    </section>
    <Link href="/" className="mt-6 inline-block font-semibold underline">Back to Dashboard</Link>
  </>;
}
