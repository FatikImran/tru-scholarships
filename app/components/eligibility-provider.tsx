"use client";
import { createContext, useContext, useState, type Dispatch, type SetStateAction } from "react";
export type Details = { income: string; cgpa: string; scholarshipId: string };
const EligibilityContext = createContext<{ details: Details | null; setDetails: Dispatch<SetStateAction<Details | null>> } | null>(null);
export function EligibilityProvider({ children }: { children: React.ReactNode }) {
  const [details, setDetails] = useState<Details | null>(null);
  return <EligibilityContext.Provider value={{ details, setDetails }}>{children}</EligibilityContext.Provider>;
}
export function useEligibility() {
  const context = useContext(EligibilityContext);
  if (!context) throw new Error("EligibilityProvider is required.");
  return context;
}
