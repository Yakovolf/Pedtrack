"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  consideredOptionFields,
  diagnosisFields,
  doctorOpinionFields,
  patientFields,
  taskFields,
  timelineEntryFields,
  treatmentPlanFields,
  type FieldConfig,
} from "@/lib/fields";

function blankToNull(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

function parseDate(value: FormDataEntryValue | null) {
  const text = blankToNull(value);
  if (!text) return null;
  return new Date(`${text}T12:00:00`);
}

function parseDateTime(value: FormDataEntryValue | null) {
  const text = blankToNull(value);
  if (!text) return null;
  return new Date(text);
}

function parseNumber(value: FormDataEntryValue | null) {
  const text = blankToNull(value);
  if (!text) return null;
  const parsed = Number.parseInt(text, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function checked(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function buildData(fields: FieldConfig[], formData: FormData) {
  const data: Record<string, any> = {};
  for (const field of fields) {
    const raw = formData.get(field.name);
    if (field.type === "date") data[field.name] = parseDate(raw);
    else if (field.type === "datetime-local") data[field.name] = parseDateTime(raw);
    else if (field.type === "number") data[field.name] = parseNumber(raw);
    else data[field.name] = blankToNull(raw);
  }
  return data;
}

function revalidatePatient(patientId: number) {
  revalidatePath("/patients");
  revalidatePath("/search");
  revalidatePath(`/patients/${patientId}`);
}

function patientRedirect(patientId: number, suffix = "") {
  revalidatePatient(patientId);
  redirect(`/patients/${patientId}${suffix}`);
}

export async function createPatientAction(formData: FormData) {
  const data = buildData(patientFields, formData);
  data.caseStatus = data.caseStatus || "Active";
  data.archivedAt = data.caseStatus === "Archived" ? new Date() : null;

  const patient = await prisma.patient.create({ data: data as any });
  revalidatePath("/patients");
  redirect(`/patients/${patient.id}?created=1`);
}

export async function updatePatientAction(id: number, formData: FormData) {
  const data = buildData(patientFields, formData);
  data.caseStatus = data.caseStatus || "Active";
  data.archivedAt = data.caseStatus === "Archived" ? new Date() : null;

  await prisma.patient.update({ where: { id }, data: data as any });
  patientRedirect(id);
}

export async function updateSnapshotAction(id: number, formData: FormData) {
  await prisma.patient.update({
    where: { id },
    data: {
      currentSummary: blankToNull(formData.get("currentSummary")),
      mainPendingIssue: blankToNull(formData.get("mainPendingIssue")),
      nextStep: blankToNull(formData.get("nextStep")),
    },
  });
  patientRedirect(id);
}

export async function closePatientAction(id: number) {
  await prisma.patient.update({ where: { id }, data: { caseStatus: "Closed", archivedAt: null } });
  patientRedirect(id);
}

export async function archivePatientAction(id: number) {
  await prisma.patient.update({ where: { id }, data: { caseStatus: "Archived", archivedAt: new Date() } });
  patientRedirect(id);
}

export async function reopenPatientAction(id: number) {
  await prisma.patient.update({ where: { id }, data: { caseStatus: "Active", archivedAt: null } });
  patientRedirect(id);
}

export async function deletePatientAction(id: number) {
  await prisma.patient.delete({ where: { id } });
  revalidatePath("/patients");
  redirect("/patients");
}

export async function createDiagnosisDetailAction(patientId: number, formData: FormData) {
  const data = buildData(diagnosisFields, formData);
  await prisma.diagnosisDetail.create({ data: { ...data, patientId } as any });
  patientRedirect(patientId);
}

export async function updateDiagnosisDetailAction(patientId: number, id: number, formData: FormData) {
  const data = buildData(diagnosisFields, formData);
  await prisma.diagnosisDetail.update({ where: { id }, data: data as any });
  patientRedirect(patientId);
}

export async function deleteDiagnosisDetailAction(patientId: number, id: number) {
  await prisma.diagnosisDetail.delete({ where: { id } });
  patientRedirect(patientId);
}

export async function createTreatmentPlanAction(patientId: number, formData: FormData) {
  const data = buildData(treatmentPlanFields, formData);
  await prisma.treatmentPlan.create({ data: { ...data, patientId } as any });
  patientRedirect(patientId);
}

export async function updateTreatmentPlanAction(patientId: number, id: number, formData: FormData) {
  const data = buildData(treatmentPlanFields, formData);
  await prisma.treatmentPlan.update({ where: { id }, data: data as any });
  patientRedirect(patientId);
}

export async function deleteTreatmentPlanAction(patientId: number, id: number) {
  await prisma.treatmentPlan.delete({ where: { id } });
  patientRedirect(patientId);
}

export async function createDoctorOpinionAction(patientId: number, formData: FormData) {
  const data = buildData(doctorOpinionFields, formData);
  const entry = await prisma.doctorOpinion.create({ data: { ...data, patientId } as any });

  if (checked(formData, "addToTimeline")) {
    const category = entry.entryType === "Second opinion" ? "Second opinion" : "Doctor communication";
    await prisma.timelineEntry.create({
      data: {
        patientId,
        eventDate: entry.dateConsulted || new Date(),
        category,
        title: `${entry.entryType}: ${entry.doctorName}`,
        details: [entry.reasonInvolved, entry.recommendationSummary].filter(Boolean).join("\n\n"),
        source: entry.entryType === "Second opinion" ? "Second opinion doctor" : "User observation",
        followUpNeeded: entry.followUpNeeded,
        relatedDoctorOpinionId: entry.id,
      },
    });
  }

  patientRedirect(patientId);
}

export async function updateDoctorOpinionAction(patientId: number, id: number, formData: FormData) {
  const data = buildData(doctorOpinionFields, formData);
  await prisma.doctorOpinion.update({ where: { id }, data: data as any });
  patientRedirect(patientId);
}

export async function deleteDoctorOpinionAction(patientId: number, id: number) {
  await prisma.doctorOpinion.delete({ where: { id } });
  patientRedirect(patientId);
}

export async function createConsideredOptionAction(patientId: number, formData: FormData) {
  const data = buildData(consideredOptionFields, formData);
  const option = await prisma.consideredOption.create({ data: { ...data, patientId } as any });

  if (checked(formData, "addToTimeline")) {
    await prisma.timelineEntry.create({
      data: {
        patientId,
        eventDate: option.dateDiscussed || new Date(),
        category: "Considered option",
        title: `Considered option: ${option.optionName}`,
        details: [option.whyConsidered, option.whyNotCurrentPlan].filter(Boolean).join("\n\n"),
        source: "User observation",
        followUpNeeded: option.followUpNeeded,
        relatedConsideredOptionId: option.id,
      },
    });
  }

  patientRedirect(patientId);
}

export async function updateConsideredOptionAction(patientId: number, id: number, formData: FormData) {
  const data = buildData(consideredOptionFields, formData);
  await prisma.consideredOption.update({ where: { id }, data: data as any });
  patientRedirect(patientId);
}

export async function deleteConsideredOptionAction(patientId: number, id: number) {
  await prisma.consideredOption.delete({ where: { id } });
  patientRedirect(patientId);
}

export async function createTimelineEntryAction(patientId: number, formData: FormData) {
  const data = buildData(timelineEntryFields, formData);
  const entry = await prisma.timelineEntry.create({ data: { ...data, patientId } as any });
  const followUpNeeded = typeof data.followUpNeeded === "string" && data.followUpNeeded.trim().length > 0;
  patientRedirect(patientId, followUpNeeded ? `?createTaskFromTimeline=${entry.id}` : "");
}

export async function updateTimelineEntryAction(patientId: number, id: number, formData: FormData) {
  const data = buildData(timelineEntryFields, formData);
  await prisma.timelineEntry.update({ where: { id }, data: data as any });
  patientRedirect(patientId);
}

export async function deleteTimelineEntryAction(patientId: number, id: number) {
  await prisma.timelineEntry.delete({ where: { id } });
  patientRedirect(patientId);
}

export async function createTaskAction(patientId: number, formData: FormData) {
  const data = buildData(taskFields, formData);
  data.status = data.status || "Open";
  if (data.status === "Done" && !data.completedAt) data.completedAt = new Date();
  await prisma.task.create({ data: { ...data, patientId } as any });
  patientRedirect(patientId);
}

export async function updateTaskAction(patientId: number, id: number, formData: FormData) {
  const data = buildData(taskFields, formData);
  data.status = data.status || "Open";
  if (data.status === "Done" && !data.completedAt) data.completedAt = new Date();
  await prisma.task.update({ where: { id }, data: data as any });
  patientRedirect(patientId);
}

export async function completeTaskAction(patientId: number, id: number, formData: FormData) {
  const completionNote = blankToNull(formData.get("completionNote"));
  const task = await prisma.task.update({
    where: { id },
    data: {
      status: "Done",
      completionNote,
      completedAt: new Date(),
    },
  });

  if (checked(formData, "createTimelineEntry")) {
    await prisma.timelineEntry.create({
      data: {
        patientId,
        eventDate: new Date(),
        category: "Task completed",
        title: `Task completed: ${task.title}`,
        details: completionNote || task.details,
        source: "User observation",
        relatedTaskId: task.id,
      },
    });
  }

  patientRedirect(patientId);
}

export async function cancelTaskAction(patientId: number, id: number) {
  await prisma.task.update({ where: { id }, data: { status: "Canceled" } });
  patientRedirect(patientId);
}

export async function deleteTaskAction(patientId: number, id: number) {
  await prisma.task.delete({ where: { id } });
  patientRedirect(patientId);
}
