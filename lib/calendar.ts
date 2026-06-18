// Placeholder for future Google Calendar integration.
// The core MVP does not sync calendar events or call external APIs.
// When implemented, default reminder titles should avoid patient names.
export const calendarTitlePrivacyOptions = [
  "Full",
  "Limited initials",
  "Private \"Case reminder\"",
  "Custom",
] as const;

export type CalendarTitlePrivacyOption = (typeof calendarTitlePrivacyOptions)[number];

export function defaultCalendarReminderTitle() {
  return "Case reminder";
}
