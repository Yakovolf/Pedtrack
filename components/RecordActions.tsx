import Link from "next/link";

export function RecordActions({ editHref, deleteAction }: { editHref: string; deleteAction: () => Promise<void> }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <Link className="touch-manipulation rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200" href={editHref}>
        Edit
      </Link>
      <form action={deleteAction}>
        <button className="touch-manipulation rounded-2xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700 hover:bg-rose-50 focus:outline-none focus:ring-4 focus:ring-rose-100" type="submit">
          Delete record
        </button>
      </form>
    </div>
  );
}
