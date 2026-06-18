# Pediatric Oncology Case Tracker

A minimal, responsive browser-based prototype for pediatric oncology referral coordination and patient advocacy case tracking.

This app is intentionally **not** an EMR, file-storage system, medical advice tool, portal, messaging app, billing app, lab tracker, treatment-recommendation tool, or billing app. It does not include file uploads and does not include an urgency field.

## Stack

- Next.js App Router
- React
- Tailwind CSS
- Prisma
- SQLite for local prototype

## MVP acceptance checklist

- Create a new patient case quickly with only a few required fields.
- Open a patient and understand the case in about 30 seconds using the header and Snapshot card.
- Patient page clearly separates demographics, diagnosis, disease details, current treatment plan, doctors/opinions, considered options, open tasks, and timeline.
- Add a timeline entry quickly.
- Create a task from a timeline entry.
- Complete a task with a completion note and optional timeline entry.
- Track second opinions separately from the current treatment plan.
- Track considered options that are not currently being done.
- See all open tasks for one patient on the patient case page.
- See all overdue tasks across all patients on the dashboard.
- Search by patient, diagnosis, doctor, mutation/fusion, protocol, timeline text, task text, second-opinion recommendation, or considered option.
- Close/archive a case without deleting history.
- No urgency field.
- No medical recommendations.
- Simple, fast, practical UI.

## Core screens

- All Patients Dashboard: `/patients`
- Patient Case Page: `/patients/[id]`
- Add/Edit Patient
- Add/Edit Diagnosis Details
- Add/Edit Treatment Plan
- Add/Edit Doctors & Opinions
- Add/Edit Considered Options
- Add/Edit Timeline Entry
- Add/Edit Task/Reminder
- Search/Filter View: `/search`
- Calendar Privacy Placeholder: `/settings/calendar`

## Tablet-friendly UI

The dashboard is card-based instead of desktop-table-only. Forms, buttons, checkboxes, and primary actions use large touch targets and responsive grids. The patient case page stacks cleanly on tablet portrait widths and expands in landscape without horizontal scrolling.

Tested design assumptions are aimed at common Android tablet browser widths around 800px to 1280px.

## Important UI separation

The patient page intentionally separates:

1. Current Treatment Plan
2. Primary treating team and other doctors involved
3. Second opinions / outside recommendations
4. Considered options that are not the current plan

This helps keep verified current plan, outside opinions, and alternatives from being mixed together.

## Workflow behavior

- After creating a patient, the case page prompts for a first timeline entry, treatment plan, doctor/opinion, or task.
- Adding a timeline entry with follow-up text redirects to a prompt asking whether to create a task.
- Completing a task asks for a completion note and whether to create a timeline entry.
- Adding a doctor/opinion includes a checkbox asking whether to add it to the timeline.
- Adding a considered option includes a checkbox asking whether to add it to the timeline.
- Close and archive actions preserve history instead of deleting the case.

## Demo data

The seed script creates fake demo data only, including the requested demo case:

- Chaim Cohen
- DOB 04/12/2018
- B-cell ALL, high risk
- Active treatment, consolidation, Day 15
- NYU, Dr. Smith
- Second opinion from Dr. Green at MSK
- Considered option: targeted therapy if mutation positive
- Timeline entries from June 1, June 7, June 12, and June 14
- Four demo tasks, including one overdue task so the dashboard overdue section is visible

All names, phone numbers, emails, institutions, and clinical details are fake demonstration data and should not be treated as medical guidance.

## Run locally

```bash
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

Then open the local URL printed by Next.js, usually `http://localhost:3000`.

## Optional local login

A simple optional Basic Auth guard is included for prototypes.

Leave `BASIC_AUTH_PASSWORD` unset to disable it. To enable it, set these in `.env`:

```bash
BASIC_AUTH_USER="coordinator"
BASIC_AUTH_PASSWORD="change-me-before-use"
```

Use HTTPS in any deployed environment. Basic Auth is only a practical MVP-level guard, not a complete production security model.

## Useful commands

```bash
npm run db:generate   # Generate Prisma client
npm run db:push       # Create/update local SQLite schema
npm run db:seed       # Load fake demo data
npm run db:reset      # Reset SQLite schema and reload fake demo data
npm run dev           # Start local dev server
npm run build         # Production build check
```

## Privacy and security basics

- Use fake data only in development.
- Do not send patient data to external APIs.
- The app does not include AI features and does not use patient data for AI training.
- Do not enable future integrations until privacy controls are reviewed.
- Avoid exposing patient names in future calendar reminders by default.
- The calendar settings page documents future title privacy options: Full, Limited initials, Private “Case reminder”, and Custom.
- Add production authentication, authorization, audit logging, encryption, backups, and HTTPS before using any sensitive real-world data.

## Data model notes

- Prisma field names use camelCase in TypeScript and map to the requested snake_case database names with `@map` and `@@map`.
- Select-like values are stored as strings rather than database enums to keep the SQLite prototype easy to adjust.
- Related records are deleted when a patient is deleted through cascading relationships, but the main UI encourages close/archive instead of deletion.
- Timeline/task cross-links are stored as optional IDs for simplicity in this first prototype.
