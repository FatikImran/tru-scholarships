import type { Metadata } from "next";
import "./globals.css";
import { EligibilityProvider } from "./components/eligibility-provider";

export const metadata: Metadata = {
  title: "TruScholarships | Eligibility checker",
  description: "A university prototype that explains scholarship eligibility clearly.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><EligibilityProvider>
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-white focus:p-4">Skip to main content</a>
    <header className="border-b border-slate-200 bg-white px-6 py-5"><div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3"><span className="text-xl font-bold">Tru<span className="text-teal-700">Scholarships</span></span><span className="text-xs font-semibold text-slate-600">UNIVERSITY PROTOTYPE</span></div></header>
    <main id="main" className="mx-auto max-w-3xl px-4 py-10 sm:px-6">{children}</main>
    </EligibilityProvider></body></html>;
}
