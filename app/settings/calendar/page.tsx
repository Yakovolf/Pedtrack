import Link from "next/link";
import { calendarTitlePrivacyOptions, defaultCalendarReminderTitle } from "@/lib/calendar";

export default function CalendarSettingsPlaceholderPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link className="text-sm font-medium text-slate-500 hover:text-slate-900" href="/patients">
        ← Back to dashboard
      </Link>
      <section className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Future integration placeholder</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Calendar privacy settings</h1>
        <p className="mt-3 text-base text-slate-600">
          The MVP stores task reminder_datetime and calendar_event_id fields, but it does not sync with Google Calendar or send patient data to external APIs.
        </p>

        <div className="mt-6 rounded-2xl bg-slate-50 p-5">
          <h2 className="text-xl font-bold text-slate-950">Future calendar title privacy options</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {calendarTitlePrivacyOptions.map((option) => (
              <div key={option} className="rounded-2xl bg-white p-4 text-base font-semibold text-slate-800 ring-1 ring-slate-100">
                {option}
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate-600">
            Recommended default for future sync: <strong>{defaultCalendarReminderTitle()}</strong>. This avoids exposing patient names in calendar notifications by default.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-base text-amber-900">
          This page is intentionally settings-only. Full Google Calendar sync should be added only after the core case tracker workflow is complete and privacy controls are reviewed.
        </div>
      </section>
    </main>
  );
}
