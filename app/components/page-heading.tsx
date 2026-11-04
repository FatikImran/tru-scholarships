"use client";
import { useEffect, useRef } from "react";
export const buttonStyle = "inline-block w-full rounded-lg bg-slate-900 px-6 py-3.5 text-center font-semibold text-white hover:bg-slate-700 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500";
export function PageHeading({ children }: { children: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [children]);
  return <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold leading-tight tracking-tight">{children}</h1>;
}
