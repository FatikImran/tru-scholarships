"use client";
import { createContext, useContext, useState } from "react";
import { validate } from "../../lib/eligibility";
import { scholarships } from "../../lib/scholarships";

export type Details = { income: string; cgpa: string; scholarshipId: string };
const EligibilityContext = createContext<{
  details: Details | null;
  saveDetails: (details: Details) => void;
  clearDetails: () => void;
} | null>(null);

const storageKey = (id: string) => `truscholarships:submitted:${id}`;

export function readStoredSubmission(id: string): string | null {
  try {
    return sessionStorage.getItem(storageKey(id));
  } catch {
    return null;
  }
}

export function parseStoredSubmission(raw: string | null): Pick<Details, "income" | "cgpa"> | null {
  if (!raw) return null;
  try {
    const values = JSON.parse(raw);
    if (typeof values?.income === "string" && typeof values?.cgpa === "string"
        && !validate("income", values.income) && !validate("cgpa", values.cgpa)) {
      return { income: values.income, cgpa: values.cgpa };
    }
  } catch {
    // Ignore malformed saved data.
  }
  return null;
}

export function EligibilityProvider({ children }: { children: React.ReactNode }) {
  const [details, setDetails] = useState<Details | null>(null);

  function saveDetails(submission: Details) {
    setDetails(submission);
    const { scholarshipId, income, cgpa } = submission;
    try {
      sessionStorage.setItem(storageKey(scholarshipId), JSON.stringify({ income, cgpa }));
    } catch {
      // Context still supports editing during this navigation session.
    }
  }

  function clearDetails() {
    setDetails(null);
    try {
      scholarships.forEach(({ id }) => sessionStorage.removeItem(storageKey(id)));
    } catch {
      // Storage may be unavailable in this browser.
    }
  }

  return <EligibilityContext.Provider value={{ details, saveDetails, clearDetails }}>{children}</EligibilityContext.Provider>;
}
export function useEligibility() {
  const context = useContext(EligibilityContext);
  if (!context) throw new Error("EligibilityProvider is required.");
  return context;
}
