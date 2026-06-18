import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pediatric Oncology Case Tracker",
  description: "A local prototype for pediatric oncology referral coordination case tracking.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/patients" className="text-base font-bold tracking-tight text-slate-950 sm:text-lg">
              Pediatric Oncology Case Tracker
            </Link>
            <nav className="flex gap-2 overflow-x-auto text-sm font-semibold text-slate-600" aria-label="Main navigation">
              <Link className="touch-manipulation whitespace-nowrap rounded-xl px-4 py-3 hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-200" href="/patients">
                Patients
              </Link>
              <Link className="touch-manipulation whitespace-nowrap rounded-xl px-4 py-3 hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-200" href="/search">
                Search
              </Link>
              <Link className="touch-manipulation whitespace-nowrap rounded-xl px-4 py-3 hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-200" href="/settings/calendar">
                Calendar privacy
              </Link>
              <Link className="touch-manipulation whitespace-nowrap rounded-xl bg-slate-950 px-4 py-3 text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200" href="/patients/new">
                Add patient
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
