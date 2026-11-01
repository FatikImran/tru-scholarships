import Link from "next/link";
import { scholarships } from "../lib/scholarships";
import { PageHeading, buttonStyle } from "./components/page-heading";
export default function DashboardPage() {
  return <>
    <PageHeading>Scholarship Dashboard</PageHeading>
    <p className="mt-3 text-slate-600">Available scholarships</p>
    <p className="mt-3 text-sm leading-6 text-slate-600">All three options use demonstration criteria. Student Support and Academic Excellence are fictional scholarships; this prototype does not verify real awards.</p>
    {scholarships.map(scholarship => <article key={scholarship.id} className="mt-6 rounded-xl border border-slate-200 bg-white p-6" aria-labelledby={`${scholarship.id}-title`}>
      <h2 id={`${scholarship.id}-title`} className="text-xl font-bold">{scholarship.name}</h2>
      <p className="my-4 leading-7 text-slate-600">For this demonstration, monthly household income must be {scholarship.maxIncome.toLocaleString("en-PK")} PKR or less and CGPA must be {scholarship.minCgpa} or higher on a 4.0 scale.</p>
      <Link href={scholarship.id === "hec" ? "/eligibility" : `/eligibility?scholarship=${scholarship.id}`} className={buttonStyle}>Check Eligibility<span className="sr-only"> for {scholarship.name}</span></Link>
    </article>)}
  </>;
}
