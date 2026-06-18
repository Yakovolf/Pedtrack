import type { ReactNode } from "react";
import Link from "next/link";

type SectionCardProps = {
  id?: string;
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  children: ReactNode;
};

export function SectionCard({ id, title, description, actionHref, actionLabel, children }: SectionCardProps) {
  return (
    <section id={id} className="scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-950">{title}</h2>
          {description ? <p className="mt-1 text-base text-slate-500">{description}</p> : null}
        </div>
        {actionHref && actionLabel ? (
          <Link
            className="touch-manipulation rounded-2xl border border-slate-200 px-5 py-3 text-center text-base font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
            href={actionHref}
          >
            {actionLabel}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
