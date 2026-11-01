import Link from "next/link";
import { findScholarship } from "../../lib/scholarships";
import { PageHeading } from "../components/page-heading";
import EligibilityForm from "./eligibility-form";

export default async function EligibilityPage({ searchParams }: { searchParams: Promise<{ scholarship?: string | string[] }> }) {
  const { scholarship: id } = await searchParams;
  const scholarship = findScholarship(id === undefined ? "hec" : typeof id === "string" ? id : "");
  if (!scholarship) return <>
    <PageHeading>Scholarship not found</PageHeading>
    <p className="my-6">Choose an available scholarship from the dashboard.</p>
    <Link href="/" className="font-semibold underline">Back to Dashboard</Link>
  </>;
  return <EligibilityForm key={scholarship.id} scholarship={scholarship} />;
}
