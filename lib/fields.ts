import {
  caseStatuses,
  consideredOptionStatuses,
  doctorEntryTypes,
  doctorRoles,
  molecularTestingStatuses,
  recommendationStatuses,
  targetableFindingsOptions,
  taskCategories,
  taskOwners,
  taskStatuses,
  timelineCategories,
  timelineSources,
  treatmentIntents,
  treatmentTypes,
} from "@/lib/options";

export type FieldType = "text" | "textarea" | "date" | "datetime-local" | "email" | "tel" | "select" | "number";

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  helper?: string;
  placeholder?: string;
};

export const patientFields: FieldConfig[] = [
  { name: "firstName", label: "First name", type: "text", required: true },
  { name: "lastName", label: "Last name", type: "text", required: true },
  { name: "dateOfBirth", label: "Date of birth", type: "date" },
  { name: "parentNames", label: "Parent names", type: "text" },
  { name: "parentPhone", label: "Parent phone", type: "tel" },
  { name: "parentEmail", label: "Parent email", type: "email" },
  { name: "primaryHospital", label: "Primary hospital", type: "text" },
  { name: "primaryOncologist", label: "Primary oncologist", type: "text" },
  { name: "currentDiseaseStatus", label: "Current disease status", type: "text" },
  { name: "currentSummary", label: "Current summary", type: "textarea" },
  { name: "mainPendingIssue", label: "Main pending issue", type: "textarea" },
  { name: "nextStep", label: "Next step", type: "textarea" },
  { name: "caseStatus", label: "Case status", type: "select", options: caseStatuses, required: true },
];

export const diagnosisFields: FieldConfig[] = [
  { name: "primaryDiagnosis", label: "Primary diagnosis", type: "text", required: true },
  { name: "subDiagnosis", label: "Sub-diagnosis", type: "text" },
  { name: "dateOfDiagnosis", label: "Date of diagnosis", type: "date" },
  { name: "stageOrRiskGroup", label: "Stage or risk group", type: "text" },
  { name: "diseaseStatus", label: "Disease status", type: "text" },
  { name: "pathologyNotes", label: "Pathology notes", type: "textarea" },
  { name: "cytogenetics", label: "Cytogenetics", type: "textarea" },
  { name: "mutationsFusions", label: "Mutations / fusions", type: "textarea" },
  { name: "molecularTestingStatus", label: "Molecular testing status", type: "select", options: molecularTestingStatuses },
  { name: "targetableFindings", label: "Targetable findings", type: "select", options: targetableFindingsOptions },
  { name: "targetedTherapyNotes", label: "Targeted therapy notes", type: "textarea" },
  { name: "notes", label: "Notes", type: "textarea" },
];

export const treatmentPlanFields: FieldConfig[] = [
  { name: "protocolOrRegimen", label: "Protocol or regimen", type: "text" },
  { name: "protocolNameOrNumber", label: "Protocol name or number", type: "text" },
  { name: "treatmentType", label: "Treatment type", type: "select", options: treatmentTypes },
  { name: "treatmentIntent", label: "Treatment intent", type: "select", options: treatmentIntents },
  { name: "currentPhase", label: "Current phase", type: "text" },
  { name: "currentCycleDayWeek", label: "Current cycle/day/week", type: "text" },
  { name: "treatmentStartDate", label: "Treatment start date", type: "date" },
  { name: "nextTreatmentDate", label: "Next treatment date", type: "date" },
  { name: "treatmentWindow", label: "Treatment window", type: "text" },
  { name: "expectedNextTestOrScan", label: "Expected next test or scan", type: "text" },
  { name: "nextDecisionPoint", label: "Next decision point", type: "textarea" },
  { name: "currentPlanSummary", label: "Current plan summary", type: "textarea" },
  { name: "whatCouldChangePlan", label: "What could change plan", type: "textarea" },
  { name: "notes", label: "Notes", type: "textarea" },
];

export const doctorOpinionFields: FieldConfig[] = [
  { name: "entryType", label: "Entry type", type: "select", options: doctorEntryTypes, required: true },
  { name: "doctorName", label: "Doctor name", type: "text", required: true },
  { name: "role", label: "Role", type: "select", options: doctorRoles },
  { name: "institution", label: "Institution", type: "text" },
  { name: "phone", label: "Phone", type: "tel" },
  { name: "email", label: "Email", type: "email" },
  { name: "dateConsulted", label: "Date consulted", type: "date" },
  { name: "reasonInvolved", label: "Reason involved", type: "textarea" },
  { name: "recommendationSummary", label: "Recommendation summary", type: "textarea" },
  { name: "differsFromCurrentPlan", label: "Differs from current plan", type: "textarea" },
  { name: "statusOfRecommendation", label: "Status of recommendation", type: "select", options: recommendationStatuses },
  { name: "followUpNeeded", label: "Follow-up needed", type: "textarea" },
  { name: "notes", label: "Notes", type: "textarea" },
];

export const consideredOptionFields: FieldConfig[] = [
  { name: "optionName", label: "Option name", type: "text", required: true },
  { name: "suggestedBy", label: "Suggested by", type: "text" },
  { name: "dateDiscussed", label: "Date discussed", type: "date" },
  { name: "whyConsidered", label: "Why considered", type: "textarea" },
  { name: "currentStatus", label: "Current status", type: "select", options: consideredOptionStatuses },
  { name: "whyNotCurrentPlan", label: "Why not current plan", type: "textarea" },
  { name: "followUpNeeded", label: "Follow-up needed", type: "textarea" },
  { name: "notes", label: "Notes", type: "textarea" },
];

export const timelineEntryFields: FieldConfig[] = [
  { name: "eventDate", label: "Event date", type: "date", required: true },
  { name: "category", label: "Category", type: "select", options: timelineCategories, required: true },
  { name: "title", label: "Title", type: "text", required: true },
  { name: "details", label: "Details", type: "textarea" },
  { name: "source", label: "Source", type: "select", options: timelineSources },
  { name: "followUpNeeded", label: "Follow-up needed", type: "textarea" },
  { name: "relatedTaskId", label: "Related task ID", type: "number", helper: "Optional: internal ID shown on related cards." },
  { name: "relatedDoctorOpinionId", label: "Related doctor/opinion ID", type: "number" },
  { name: "relatedConsideredOptionId", label: "Related considered option ID", type: "number" },
];

export const taskFields: FieldConfig[] = [
  { name: "title", label: "Title", type: "text", required: true },
  { name: "details", label: "Details", type: "textarea" },
  { name: "category", label: "Category", type: "select", options: taskCategories },
  { name: "owner", label: "Owner", type: "select", options: taskOwners },
  { name: "dueDate", label: "Due date", type: "date" },
  { name: "reminderDatetime", label: "Reminder date/time", type: "datetime-local" },
  { name: "status", label: "Status", type: "select", options: taskStatuses, required: true },
  { name: "relatedTimelineEntryId", label: "Related timeline entry ID", type: "number" },
  { name: "relatedDoctorOpinionId", label: "Related doctor/opinion ID", type: "number" },
  { name: "relatedConsideredOptionId", label: "Related considered option ID", type: "number" },
  { name: "completionNote", label: "Completion note", type: "textarea" },
  { name: "completedAt", label: "Completed at", type: "datetime-local" },
  { name: "calendarEventId", label: "Calendar event ID", type: "text", helper: "Optional external calendar reference only; no calendar integration in this prototype." },
];

export const simpleTimelineEntryFields = timelineEntryFields.filter(
  (field) => !["relatedTaskId", "relatedDoctorOpinionId", "relatedConsideredOptionId"].includes(field.name),
);

export const simpleTaskFields = taskFields.filter(
  (field) => !["relatedTimelineEntryId", "relatedDoctorOpinionId", "relatedConsideredOptionId", "completionNote", "completedAt", "calendarEventId"].includes(field.name),
);
