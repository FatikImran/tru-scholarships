import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TruScholarships | Eligibility checker",
  description: "A university prototype that explains scholarship eligibility clearly.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
