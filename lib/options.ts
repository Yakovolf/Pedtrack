export const caseStatuses = ["Active", "Paused", "Closed", "Archived"];

export const molecularTestingStatuses = [
  "Not sent",
  "Sent",
  "Pending",
  "Resulted",
  "Partially resulted",
  "Unknown",
  "Not applicable",
];

export const targetableFindingsOptions = [
  "Yes",
  "No",
  "Pending",
  "Unclear",
  "Not applicable",
];

export const treatmentTypes = [
  "Chemotherapy",
  "Surgery",
  "Radiation",
  "Immunotherapy",
  "Targeted therapy",
  "Transplant",
  "CAR-T",
  "Maintenance",
  "Surveillance",
  "Supportive care",
  "Combination",
  "Other",
];

export const treatmentIntents = [
  "Curative",
  "Disease control",
  "Bridge to transplant",
  "Relapse therapy",
  "Supportive",
  "Unknown",
];

export const doctorEntryTypes = [
  "Primary treating team",
  "Other doctor involved",
  "Second opinion",
  "Trial doctor",
  "Supportive care",
  "Other",
];

export const doctorRoles = [
  "Primary oncologist",
  "Oncology nurse or NP",
  "Social worker",
  "Surgeon",
  "Radiation oncologist",
  "Transplant doctor",
  "Trial doctor",
  "Second opinion doctor",
  "Other",
];

export const recommendationStatuses = [
  "Current treating plan",
  "Adopted",
  "Partly adopted",
  "Not adopted",
  "Still considering",
  "Needs clarification",
  "Conflicts with current plan",
  "Not applicable",
  "Unknown",
];

export const consideredOptionStatuses = [
  "Not current plan",
  "Waiting for result",
  "Waiting for scan",
  "Waiting for response assessment",
  "Waiting for treating team clarification",
  "Rejected by treating team",
  "Family declined",
  "Still under discussion",
  "Unknown",
];

export const timelineCategories = [
  "Intake",
  "Diagnosis",
  "Treatment update",
  "Doctor communication",
  "Family communication",
  "Second opinion",
  "Test-result",
  "Appointment",
  "Admission-ER",
  "Complication",
  "Decision point",
  "Protocol change",
  "Considered option",
  "Supportive care",
  "Task completed",
  "Other",
];

export const timelineSources = [
  "Parent reported",
  "Patient reported",
  "Treating oncologist",
  "Oncology nurse-NP",
  "Second opinion doctor",
  "Hospital note",
  "Test report",
  "Trial coordinator",
  "Social worker",
  "User observation",
  "Needs verification",
  "Other",
];

export const taskCategories = [
  "Clarify medical question",
  "Follow up on test-result",
  "Prepare for appointment",
  "After-appointment follow-up",
  "Schedule appointment",
  "Check in with family",
  "Doctor follow-up",
  "Second opinion",
  "Clinical trial",
  "Supportive care",
  "Insurance-logistics",
  "Other",
];

export const taskOwners = [
  "Me",
  "Parent",
  "Treating doctor-team",
  "Second opinion doctor",
  "Hospital-admin",
  "Insurance",
  "Outside center",
  "Other",
];

export const taskStatuses = [
  "Open",
  "Waiting",
  "Done",
  "Overdue",
  "Canceled",
  "Escalated",
];
