import Link from "next/link";
import type { ReactNode } from "react";
import type { FieldConfig } from "@/lib/fields";
import { inputDateTimeValue, inputDateValue } from "@/lib/format";

type EntityFormProps = {
  title: string;
  description?: string;
  fields: FieldConfig[];
  action: (formData: FormData) => Promise<void>;
  initialData?: Record<string, any> | null;
  submitLabel?: string;
  cancelHref: string;
  children?: ReactNode;
};

function valueForField(field: FieldConfig, initialData?: Record<string, any> | null) {
  const value = initialData?.[field.name];
  if (field.type === "date") return inputDateValue(value);
  if (field.type === "datetime-local") return inputDateTimeValue(value);
  return value ?? "";
}

export function EntityForm({
  title,
  description,
  fields,
  action,
  initialData,
  submitLabel = "Save",
  cancelHref,
  children,
}: EntityFormProps) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link className="text-sm font-medium text-slate-500 hover:text-slate-900" href={cancelHref}>
            ← Back
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
          {description ? <p className="mt-2 max-w-3xl text-base text-slate-600">{description}</p> : null}
        </div>
      </div>

      <form action={action} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="grid gap-5 md:grid-cols-2">
          {fields.map((field) => {
            const initialValue = valueForField(field, initialData);
            const commonProps = {
              id: field.name,
              name: field.name,
              required: field.required,
              defaultValue: initialValue,
              placeholder: field.placeholder,
              className:
                "mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-950 outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-100",
            };

            return (
              <label
                key={field.name}
                className={field.type === "textarea" ? "md:col-span-2" : undefined}
                htmlFor={field.name}
              >
                <span className="text-base font-semibold text-slate-800">
                  {field.label}
                  {field.required ? <span className="text-rose-600"> *</span> : null}
                </span>

                {field.type === "textarea" ? (
                  <textarea {...commonProps} rows={4} />
                ) : field.type === "select" ? (
                  <select
                    id={field.name}
                    name={field.name}
                    required={field.required}
                    defaultValue={initialValue || ""}
                    className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-950 outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-100"
                  >
                    <option value="">Select...</option>
                    {field.options?.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input {...commonProps} type={field.type} />
                )}

                {field.helper ? <span className="mt-1 block text-sm text-slate-500">{field.helper}</span> : null}
              </label>
            );
          })}
        </div>

        {children ? <div className="mt-6 border-t border-slate-100 pt-6">{children}</div> : null}

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            className="touch-manipulation rounded-2xl border border-slate-200 px-5 py-3 text-center text-base font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
            href={cancelHref}
          >
            Cancel
          </Link>
          <button
            className="touch-manipulation rounded-2xl bg-slate-950 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200"
            type="submit"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </main>
  );
}
