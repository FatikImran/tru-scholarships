"use client";
import Link from "next/link";
import { findScholarship } from "../../lib/scholarships";
import { getReasons, validate } from "../../lib/eligibility";
import { useEligibility } from "../components/eligibility-provider";
import { PageHeading, buttonStyle } from "../components/page-heading";

export default function ResultsPage() {
  const { details, clearDetails } = useEligibility();
  const scholarship = details ? findScholarship(details.scholarshipId) : undefined;
  const valid = details && scholarship && !validate("income", details.income) && !validate("cgpa", details.cgpa);
  const reasons = valid ? getReasons(Number(details.income), Number(details.cgpa), scholarship) : [];
  const title = !valid ? "Your details are needed" : reasons.length ? "You did not meet the demo criteria" : "You meet the demo criteria";
  return <>
    <p className="mb-4 font-semibold text-teal-800">{scholarship ? `Results for: ${scholarship.name}` : "Scholarship results"}</p>
    <section aria-live="polite" aria-atomic="true" className={`rounded-xl border p-6 ${!valid ? "border-slate-300 bg-white" : reasons.length ? "border-red-300 bg-red-50 text-red-900" : "border-green-300 bg-green-50 text-green-900"}`}>
      <PageHeading>{title}</PageHeading>
      {!valid ? <p className="mt-4">Submit your details in the eligibility wizard to see your result.</p> : <>
        <p className="mt-4 leading-7">This check covers two criteria only (income and CGPA) and uses demo data. It is not an official eligibility decision.</p>
        {reasons.length > 0 && <>
          <h2 className="mt-4 font-semibold">Criteria you did not meet</h2>
          <ul className="mt-2 list-disc space-y-2 pl-6 leading-7">
            {reasons.map(reason => <li key={reason}>{reason}</li>)}
          </ul>
        </>}
        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm"><div><dt>Monthly household income</dt><dd className="mt-1 font-semibold">{Number(details.income).toLocaleString("en-PK")} PKR</dd></div><div><dt>CGPA</dt><dd className="mt-1 font-semibold">{details.cgpa} / 4.0</dd></div></dl>
      </>}
    </section>
    <p className="my-6 text-sm leading-6 text-slate-600">This simulated result covers two criteria only. Confirm official requirements with your university’s financial aid office.</p>
    {!valid && <Link href="/eligibility" className="mb-5 inline-block font-semibold underline">Go to Eligibility Wizard</Link>}
    <div className={valid ? "grid gap-3 sm:grid-cols-2" : undefined}>
      <Link href="/" onClick={clearDetails} className={buttonStyle}>Back to Dashboard</Link>
      {valid && <Link href={scholarship.id === "hec" ? "/eligibility" : `/eligibility?scholarship=${scholarship.id}`} className={buttonStyle}>Edit details</Link>}
    </div>
  </>;
}
