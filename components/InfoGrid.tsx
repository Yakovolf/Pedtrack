import { empty } from "@/lib/format";

export function InfoGrid({ items }: { items: { label: string; value?: any }[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl bg-slate-50 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item.label}</dt>
          <dd className="mt-1 whitespace-pre-wrap text-base font-medium text-slate-900">{empty(item.value)}</dd>
        </div>
      ))}
    </dl>
  );
}
