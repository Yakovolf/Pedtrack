import Link from "next/link";

export function EmptyState({ message, href, label }: { message: string; href?: string; label?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
      <p className="text-base text-slate-600">{message}</p>
      {href && label ? (
        <Link className="mt-4 inline-flex touch-manipulation rounded-2xl bg-slate-950 px-5 py-3 text-base font-semibold text-white focus:outline-none focus:ring-4 focus:ring-slate-200" href={href}>
          {label}
        </Link>
      ) : null}
    </div>
  );
}
