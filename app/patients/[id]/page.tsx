import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import {
  archivePatientAction,
  cancelTaskAction,
  closePatientAction,
  deleteConsideredOptionAction,
  deleteDiagnosisDetailAction,
  deleteDoctorOpinionAction,
  deleteTimelineEntryAction,
  deleteTreatmentPlanAction,
  reopenPatientAction,
  updateSnapshotAction,
} from "@/app/actions";
import { EmptyState } from "@/components/EmptyState";
import { InfoGrid } from "@/components/InfoGrid";
import { RecordActions } from "@/components/RecordActions";
import { SectionCard } from "@/components/SectionCard";
import { timelineCategories, timelineSources } from "@/lib/options";
import { empty, formatDate, formatDateTime, isOpenTask, overdueByDate, patientAge } from "@/lib/format";
import { prisma } from "@/lib/prisma";

function badge(text?: string | null, tone: "slate" | "amber" | "rose" = "slate") {
  if (!text) return null;
  const classes = {
    slate: "bg-slate-100 text-slate-700",
    amber: "bg-amber-100 text-amber-800",
    rose: "bg-rose-100 text-rose-700",
  };
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${classes[tone]}`}>{text}</span>;
}

function smallMeta(items: (string | null | undefined)[]) {
  return items.filter(Boolean).join(" · ");
}

function CardShell({ children, highlight = false }: { children: ReactNode; highlight?: boolean }) {
  return <div className={`rounded-2xl border p-4 ${highlight ? "border-rose-200 bg-rose-50" : "border-slate-200 bg-white"}`}>{children}</div>;
}

function textFilter(value: string | undefined, selected: string | undefined) {
  return !selected || value === selected;
}

function dateFromInput(value?: string) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function afterOrSame(date: Date, min: Date | null) {
  if (!min) return true;
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy >= min;
}

function beforeOrSame(date: Date, max: Date | null) {
  if (!max) return true;
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  max.setHours(23, 59, 59, 999);
  return copy <= max;
}

function taskSortValue(task: any) {
  if (overdueByDate(task.dueDate, task.status) || task.status === "Overdue") return 0;
  const order: Record<string, number> = { Open: 1, Escalated: 2, Waiting: 3 };
  return order[task.status] ?? 9;
}

export default async function PatientCasePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    created?: string;
    createTaskFromTimeline?: string;
    timelineSort?: string;
    timelineCategory?: string;
    timelineSource?: string;
    timelineFrom?: string;
    timelineTo?: string;
    timelineFollowUp?: string;
    timelineRelated?: string;
  }>;
}) {
  const { id: idParam } = await params;
  const filters = await searchParams;
  const id = Number(idParam);
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      diagnosisDetails: { orderBy: { updatedAt: "desc" } },
      treatmentPlans: { orderBy: { updatedAt: "desc" } },
      doctorsOpinions: { orderBy: [{ entryType: "asc" }, { updatedAt: "desc" }] },
      consideredOptions: { orderBy: { updatedAt: "desc" } },
      tasks: { orderBy: [{ dueDate: "asc" }, { updatedAt: "desc" }] },
      timelineEntries: { orderBy: { eventDate: "desc" } },
    },
  });

  if (!patient) notFound();

  const latestDiagnosis = patient.diagnosisDetails[0];
  const currentPlan = patient.treatmentPlans[0];
  const openTasks = patient.tasks
    .filter((task) => isOpenTask(task.status))
    .sort((a, b) => taskSortValue(a) - taskSortValue(b) || (a.dueDate?.getTime() ?? 99_999_999_999_999) - (b.dueDate?.getTime() ?? 99_999_999_999_999));
  const completedTasks = patient.tasks.filter((task) => !isOpenTask(task.status));

  const primaryTeam = patient.doctorsOpinions.filter((entry) => entry.entryType === "Primary treating team");
  const otherDoctors = patient.doctorsOpinions.filter((entry) => entry.entryType === "Other doctor involved");
  const secondOpinions = patient.doctorsOpinions.filter((entry) => entry.entryType === "Second opinion");
  const trialSupportOther = patient.doctorsOpinions.filter((entry) => !["Primary treating team", "Other doctor involved", "Second opinion"].includes(entry.entryType));

  const timelineFrom = dateFromInput(filters.timelineFrom);
  const timelineTo = dateFromInput(filters.timelineTo);
  const filteredTimeline = patient.timelineEntries
    .filter((entry) => textFilter(entry.category, filters.timelineCategory))
    .filter((entry) => textFilter(entry.source ?? undefined, filters.timelineSource))
    .filter((entry) => afterOrSame(entry.eventDate, timelineFrom))
    .filter((entry) => beforeOrSame(entry.eventDate, timelineTo))
    .filter((entry) => !filters.timelineFollowUp || Boolean(entry.followUpNeeded))
    .filter((entry) => {
      if (filters.timelineRelated === "secondOpinion") return Boolean(entry.relatedDoctorOpinionId) || entry.category === "Second opinion";
      if (filters.timelineRelated === "consideredOption") return Boolean(entry.relatedConsideredOptionId) || entry.category === "Considered option";
      return true;
    })
    .sort((a, b) => {
      const diff = a.eventDate.getTime() - b.eventDate.getTime();
      return filters.timelineSort === "asc" ? diff : -diff;
    });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link className="text-sm font-medium text-slate-500 hover:text-slate-900" href="/patients">
            ← All patients
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              {patient.firstName} {patient.lastName}
            </h1>
            {badge(patient.caseStatus)}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <HeaderFact label="DOB / age" value={`${formatDate(patient.dateOfBirth)} · ${patientAge(patient.dateOfBirth)}`} />
            <HeaderFact label="Primary diagnosis" value={latestDiagnosis?.primaryDiagnosis || "Not entered"} />
            <HeaderFact label="Disease status" value={patient.currentDiseaseStatus || latestDiagnosis?.diseaseStatus || "Not entered"} />
            <HeaderFact label="Current phase" value={currentPlan?.currentPhase || "Not entered"} />
            <HeaderFact label="Primary oncologist" value={patient.primaryOncologist || "Not entered"} />
            <HeaderFact label="Next step" value={patient.nextStep || "Not entered"} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="touch-manipulation rounded-2xl border border-slate-200 bg-white px-5 py-3 text-base font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200" href={`/patients/${id}/edit`}>
            Edit patient
          </Link>
          {patient.caseStatus === "Active" ? (
            <form action={closePatientAction.bind(null, id)}>
              <button className="touch-manipulation rounded-2xl border border-slate-200 bg-white px-5 py-3 text-base font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200" type="submit">
                Close case
              </button>
            </form>
          ) : (
            <form action={reopenPatientAction.bind(null, id)}>
              <button className="touch-manipulation rounded-2xl border border-emerald-200 bg-white px-5 py-3 text-base font-semibold text-emerald-800 hover:bg-emerald-50 focus:outline-none focus:ring-4 focus:ring-emerald-100" type="submit">
                Reopen case
              </button>
            </form>
          )}
          {patient.caseStatus !== "Archived" ? (
            <form action={archivePatientAction.bind(null, id)}>
              <button className="touch-manipulation rounded-2xl border border-amber-200 bg-white px-5 py-3 text-base font-semibold text-amber-800 hover:bg-amber-50 focus:outline-none focus:ring-4 focus:ring-amber-100" type="submit">
                Archive case
              </button>
            </form>
          ) : null}
        </div>
      </div>

      {filters.created ? (
        <WorkflowPrompt
          title="Patient created. Add the first case context next."
          description="Partial cases are allowed. Add whichever item you know first."
          actions={[
            { href: `/patients/${id}/timeline/new`, label: "Add first timeline entry" },
            { href: `/patients/${id}/treatment-plans/new`, label: "Add treatment plan" },
            { href: `/patients/${id}/doctors-opinions/new`, label: "Add doctor/opinion" },
            { href: `/patients/${id}/tasks/new`, label: "Add task" },
          ]}
        />
      ) : null}

      {filters.createTaskFromTimeline ? (
        <WorkflowPrompt
          title="This timeline entry has follow-up noted. Create a task?"
          description="Turning follow-up text into a task keeps the next step visible on the dashboard."
          actions={[
            { href: `/patients/${id}/tasks/new?fromTimeline=${filters.createTaskFromTimeline}`, label: "Create task from timeline entry" },
            { href: `/patients/${id}`, label: "Not now" },
          ]}
        />
      ) : null}

      <div className="mb-6 rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Coordination note: validate feelings, not conclusions. Facts before interpretations. This tracker is for clarification and coordination, not treatment recommendations.
      </div>

      <nav className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Primary case actions">
        <Link className="touch-manipulation rounded-2xl bg-slate-950 px-5 py-4 text-center text-base font-bold text-white focus:outline-none focus:ring-4 focus:ring-slate-200" href={`/patients/${id}/timeline/new`}>Add Timeline Entry</Link>
        <Link className="touch-manipulation rounded-2xl bg-white px-5 py-4 text-center text-base font-bold text-slate-800 ring-1 ring-slate-200 focus:outline-none focus:ring-4 focus:ring-slate-200" href={`/patients/${id}/tasks/new`}>Add Task</Link>
        <a className="touch-manipulation rounded-2xl bg-white px-5 py-4 text-center text-base font-bold text-slate-800 ring-1 ring-slate-200 focus:outline-none focus:ring-4 focus:ring-slate-200" href="#snapshot">Edit Snapshot</a>
        <a className="touch-manipulation rounded-2xl bg-white px-5 py-4 text-center text-base font-bold text-slate-800 ring-1 ring-slate-200 focus:outline-none focus:ring-4 focus:ring-slate-200" href="#treatment">Review Treatment Plan</a>
      </nav>

      <div className="grid gap-6">
        <SectionCard id="snapshot" title="Snapshot" description="Fast 30-second case view. Current summary, pending issue, and next step are editable here.">
          <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
            <InfoGrid
              items={[
                { label: "Patient full name", value: `${patient.firstName} ${patient.lastName}` },
                { label: "DOB", value: formatDate(patient.dateOfBirth) },
                { label: "Age", value: patientAge(patient.dateOfBirth) },
                { label: "Parent / guardian names", value: patient.parentNames },
                { label: "Parent phone", value: patient.parentPhone },
                { label: "Parent email", value: patient.parentEmail },
                { label: "Primary diagnosis", value: latestDiagnosis?.primaryDiagnosis },
                { label: "Sub-diagnosis", value: latestDiagnosis?.subDiagnosis },
                { label: "Current disease status", value: patient.currentDiseaseStatus || latestDiagnosis?.diseaseStatus },
                { label: "Current treatment phase", value: currentPlan?.currentPhase },
                { label: "Primary hospital", value: patient.primaryHospital },
                { label: "Primary oncologist", value: patient.primaryOncologist },
                { label: "Current summary", value: patient.currentSummary },
                { label: "Main pending issue", value: patient.mainPendingIssue },
                { label: "Next step", value: patient.nextStep },
              ]}
            />
            <form action={updateSnapshotAction.bind(null, id)} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-bold text-slate-950">Quick edit snapshot</h3>
              <p className="mt-1 text-sm text-slate-500">Keep these three fields short and current so the case is readable at a glance.</p>
              <QuickTextarea name="currentSummary" label="Current summary" defaultValue={patient.currentSummary} />
              <QuickTextarea name="mainPendingIssue" label="Main pending issue" defaultValue={patient.mainPendingIssue} />
              <QuickTextarea name="nextStep" label="Next step" defaultValue={patient.nextStep} />
              <button className="mt-4 touch-manipulation rounded-2xl bg-slate-950 px-5 py-3 text-base font-semibold text-white hover:bg-slate-800" type="submit">
                Save snapshot
              </button>
            </form>
          </div>
        </SectionCard>

        <SectionCard id="diagnosis" title="Diagnosis & Disease Details" description="Diagnosis, stage/risk, pathology, cytogenetics, molecular findings, and uncertainty." actionHref={`/patients/${id}/diagnosis/new`} actionLabel="Add diagnosis details">
          <div className="grid gap-4">
            {patient.diagnosisDetails.map((entry) => (
              <CardShell key={entry.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-950">{entry.primaryDiagnosis}</h3>
                    <p className="mt-1 text-sm text-slate-500">{smallMeta([entry.subDiagnosis, entry.stageOrRiskGroup, entry.diseaseStatus]) || "No details entered"}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">{badge(entry.molecularTestingStatus)}{badge(entry.targetableFindings)}</div>
                </div>
                <InfoGrid items={[
                  { label: "Primary diagnosis", value: entry.primaryDiagnosis },
                  { label: "Sub-diagnosis", value: entry.subDiagnosis },
                  { label: "Date of diagnosis", value: formatDate(entry.dateOfDiagnosis) },
                  { label: "Stage / risk group", value: entry.stageOrRiskGroup },
                  { label: "Disease status", value: entry.diseaseStatus },
                  { label: "Pathology notes", value: entry.pathologyNotes },
                  { label: "Cytogenetics", value: entry.cytogenetics },
                  { label: "Mutations / fusions / molecular findings", value: entry.mutationsFusions },
                  { label: "Molecular testing status", value: entry.molecularTestingStatus },
                  { label: "Targetable findings", value: entry.targetableFindings },
                  { label: "Targeted therapy notes", value: entry.targetedTherapyNotes },
                  { label: "Notes / uncertainty", value: entry.notes },
                ]} />
                <RecordActions editHref={`/patients/${id}/diagnosis/${entry.id}/edit`} deleteAction={deleteDiagnosisDetailAction.bind(null, id, entry.id)} />
              </CardShell>
            ))}
            {patient.diagnosisDetails.length === 0 ? <EmptyState message="No diagnosis details entered yet." href={`/patients/${id}/diagnosis/new`} label="Add diagnosis details" /> : null}
          </div>
        </SectionCard>

        <SectionCard id="treatment" title="Current Treatment Plan" description="Only the active/current plan belongs here. Outside recommendations and alternatives are intentionally separate below." actionHref={`/patients/${id}/treatment-plans/new`} actionLabel="Add treatment plan">
          <div className="grid gap-4">
            {patient.treatmentPlans.map((plan) => (
              <CardShell key={plan.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-950">{plan.protocolOrRegimen || "Treatment plan"}</h3>
                    <p className="mt-1 text-sm text-slate-500">{smallMeta([plan.protocolNameOrNumber, plan.currentPhase, plan.currentCycleDayWeek])}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">{badge(plan.treatmentType)}{badge(plan.treatmentIntent)}</div>
                </div>
                <InfoGrid items={[
                  { label: "Protocol / regimen", value: plan.protocolOrRegimen },
                  { label: "Protocol name or number", value: plan.protocolNameOrNumber },
                  { label: "Treatment type", value: plan.treatmentType },
                  { label: "Treatment intent", value: plan.treatmentIntent },
                  { label: "Current phase", value: plan.currentPhase },
                  { label: "Current cycle / day / week", value: plan.currentCycleDayWeek },
                  { label: "Treatment start date", value: formatDate(plan.treatmentStartDate) },
                  { label: "Next treatment date", value: formatDate(plan.nextTreatmentDate) },
                  { label: "Treatment window", value: plan.treatmentWindow },
                  { label: "Expected next test / scan", value: plan.expectedNextTestOrScan },
                  { label: "Next decision point", value: plan.nextDecisionPoint },
                  { label: "Current plan summary", value: plan.currentPlanSummary },
                  { label: "What could change the plan", value: plan.whatCouldChangePlan },
                  { label: "Notes", value: plan.notes },
                ]} />
                <RecordActions editHref={`/patients/${id}/treatment-plans/${plan.id}/edit`} deleteAction={deleteTreatmentPlanAction.bind(null, id, plan.id)} />
              </CardShell>
            ))}
            {patient.treatmentPlans.length === 0 ? <EmptyState message="No current treatment plan entered yet." href={`/patients/${id}/treatment-plans/new`} label="Add treatment plan" /> : null}
          </div>
        </SectionCard>

        <SectionCard id="doctors" title="Doctors & Opinions" description="Primary treating team, other doctors, second opinions, and trial/supportive/other entries are separated on purpose." actionHref={`/patients/${id}/doctors-opinions/new`} actionLabel="Add doctor/opinion">
          <div className="grid gap-5">
            <DoctorGroup title="Primary treating team" entries={primaryTeam} patientId={id} />
            <DoctorGroup title="Other doctors involved" entries={otherDoctors} patientId={id} />
            <DoctorGroup title="Second opinions" entries={secondOpinions} patientId={id} />
            <DoctorGroup title="Trial / supportive care / other" entries={trialSupportOther} patientId={id} />
          </div>
        </SectionCard>

        <SectionCard id="considered-options" title="Considered Options / Not Current Plan" description="Options discussed but not currently being done. Keep these separate from the current treatment plan." actionHref={`/patients/${id}/considered-options/new`} actionLabel="Add considered option">
          <div className="grid gap-4">
            {patient.consideredOptions.map((option) => (
              <CardShell key={option.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-950">{option.optionName}</h3>
                    <p className="mt-1 text-sm text-slate-500">{smallMeta([`Discussed ${formatDate(option.dateDiscussed)}`, option.suggestedBy])}</p>
                  </div>
                  {badge(option.currentStatus)}
                </div>
                <InfoGrid items={[
                  { label: "Option considered", value: option.optionName },
                  { label: "Suggested by", value: option.suggestedBy },
                  { label: "Date discussed", value: formatDate(option.dateDiscussed) },
                  { label: "Why considered", value: option.whyConsidered },
                  { label: "Current status", value: option.currentStatus },
                  { label: "Why not current plan", value: option.whyNotCurrentPlan },
                  { label: "Follow-up needed", value: option.followUpNeeded },
                  { label: "Notes", value: option.notes },
                ]} />
                <RecordActions editHref={`/patients/${id}/considered-options/${option.id}/edit`} deleteAction={deleteConsideredOptionAction.bind(null, id, option.id)} />
              </CardShell>
            ))}
            {patient.consideredOptions.length === 0 ? <EmptyState message="No considered options entered yet." href={`/patients/${id}/considered-options/new`} label="Add considered option" /> : null}
          </div>
        </SectionCard>

        <SectionCard id="tasks" title="Open Tasks / Next Steps" description="Open, waiting, escalated, and overdue tasks stay visible. Completed and canceled tasks are collapsed below." actionHref={`/patients/${id}/tasks/new`} actionLabel="Add task/reminder">
          <div className="grid gap-4">
            {openTasks.map((task) => (
              <CardShell key={task.id} highlight={overdueByDate(task.dueDate, task.status) || task.status === "Overdue"}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-950">{task.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{smallMeta([task.category, `Owner: ${empty(task.owner)}`, `Due: ${formatDate(task.dueDate)}`])}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {badge(task.status)}
                    {overdueByDate(task.dueDate, task.status) ? badge("Overdue by date", "rose") : null}
                  </div>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-4">
                  <MiniField label="Due date" value={formatDate(task.dueDate)} />
                  <MiniField label="Owner" value={task.owner} />
                  <MiniField label="Status" value={task.status} />
                  <MiniField label="Category" value={task.category} />
                </div>
                {task.details ? <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{task.details}</p> : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link className="touch-manipulation rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800" href={`/patients/${id}/tasks/${task.id}/complete`}>
                    Mark done
                  </Link>
                  <Link className="touch-manipulation rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" href={`/patients/${id}/tasks/${task.id}/edit`}>
                    Edit
                  </Link>
                  <form action={cancelTaskAction.bind(null, id, task.id)}>
                    <button className="touch-manipulation rounded-2xl border border-amber-200 px-4 py-3 text-sm font-semibold text-amber-800 hover:bg-amber-50" type="submit">
                      Cancel
                    </button>
                  </form>
                </div>
              </CardShell>
            ))}
            {openTasks.length === 0 ? <EmptyState message="No open tasks. Add a task/reminder to track the next step." href={`/patients/${id}/tasks/new`} label="Add task/reminder" /> : null}
            {completedTasks.length ? (
              <details className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <summary className="cursor-pointer text-base font-bold text-slate-700">Show completed / canceled tasks ({completedTasks.length})</summary>
                <div className="mt-4 grid gap-3">
                  {completedTasks.map((task) => (
                    <div key={task.id} className="rounded-2xl bg-white p-3 text-sm">
                      <div className="flex flex-wrap justify-between gap-2">
                        <span className="font-semibold text-slate-900">{task.title}</span>
                        <span className="text-slate-500">{task.status} · {formatDateTime(task.completedAt)}</span>
                      </div>
                      {task.completionNote ? <p className="mt-2 whitespace-pre-wrap text-slate-600">{task.completionNote}</p> : null}
                    </div>
                  ))}
                </div>
              </details>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard id="timeline" title="Timeline" description="Newest first by default. Filter by category, source, date range, follow-up, and related records." actionHref={`/patients/${id}/timeline/new`} actionLabel="Add timeline entry">
          <form className="mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-4" action={`/patients/${id}`}>
            <div className="grid gap-3 md:grid-cols-4">
              <FilterSelect name="timelineSort" label="Sort" value={filters.timelineSort ?? "desc"} options={[{ label: "Newest first", value: "desc" }, { label: "Oldest first", value: "asc" }]} />
              <FilterSelect name="timelineCategory" label="Category" value={filters.timelineCategory} options={timelineCategories.map((value) => ({ label: value, value }))} />
              <FilterSelect name="timelineSource" label="Source" value={filters.timelineSource} options={timelineSources.map((value) => ({ label: value, value }))} />
              <FilterSelect name="timelineRelated" label="Related to" value={filters.timelineRelated} options={[{ label: "Second opinion", value: "secondOpinion" }, { label: "Considered option", value: "consideredOption" }]} />
              <FilterInput name="timelineFrom" label="From" type="date" value={filters.timelineFrom} />
              <FilterInput name="timelineTo" label="To" type="date" value={filters.timelineTo} />
              <label className="flex items-end gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700">
                <input type="checkbox" name="timelineFollowUp" defaultChecked={filters.timelineFollowUp === "on"} />
                Follow-up needed only
              </label>
              <div className="flex items-end gap-2">
                <button className="touch-manipulation rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white" type="submit">Apply</button>
                <Link className="touch-manipulation rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700" href={`/patients/${id}`}>Reset</Link>
              </div>
            </div>
          </form>

          <div className="grid gap-4">
            {filteredTimeline.map((entry) => (
              <div key={entry.id} className="relative rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-500">{formatDate(entry.eventDate)}</div>
                    <h3 className="mt-1 font-bold text-slate-950">{entry.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{smallMeta([entry.category, entry.source])}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {entry.followUpNeeded ? badge("Follow-up needed", "amber") : null}
                    {entry.relatedDoctorOpinionId ? badge("Related to opinion") : null}
                    {entry.relatedConsideredOptionId ? badge("Related to option") : null}
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{entry.details || "No details entered."}</p>
                {entry.followUpNeeded ? <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">Follow-up: {entry.followUpNeeded}</p> : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link className="touch-manipulation rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" href={`/patients/${id}/tasks/new?fromTimeline=${entry.id}`}>
                    Create task from entry
                  </Link>
                  <RecordActions editHref={`/patients/${id}/timeline/${entry.id}/edit`} deleteAction={deleteTimelineEntryAction.bind(null, id, entry.id)} />
                </div>
              </div>
            ))}
            {filteredTimeline.length === 0 ? <EmptyState message="No timeline entries match these filters." href={`/patients/${id}/timeline/new`} label="Add timeline entry" /> : null}
          </div>
        </SectionCard>
      </div>
    </main>
  );
}

function HeaderFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900">{value}</div>
    </div>
  );
}

function WorkflowPrompt({ title, description, actions }: { title: string; description: string; actions: { href: string; label: string }[] }) {
  return (
    <div className="mb-6 rounded-3xl border border-sky-200 bg-sky-50 p-5">
      <h2 className="font-bold text-sky-950">{title}</h2>
      <p className="mt-1 text-sm text-sky-800">{description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {actions.map((action) => (
          <Link key={action.href} href={action.href} className="touch-manipulation rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-sky-900 ring-1 ring-sky-200 hover:bg-sky-100">
            {action.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function QuickTextarea({ name, label, defaultValue }: { name: string; label: string; defaultValue?: string | null }) {
  return (
    <label className="mt-4 block">
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <textarea name={name} defaultValue={defaultValue ?? ""} rows={3} className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-100" />
    </label>
  );
}

function DoctorGroup({ title, entries, patientId }: { title: string; entries: any[]; patientId: number }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">{title}</h3>
      <DoctorList entries={entries} patientId={patientId} />
    </div>
  );
}

function DoctorList({ entries, patientId }: { entries: any[]; patientId: number }) {
  if (entries.length === 0) return <EmptyState message="No records in this doctor/opinion group." />;
  return (
    <div className="grid gap-4">
      {entries.map((entry) => (
        <CardShell key={entry.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="font-bold text-slate-950">{entry.doctorName}</h4>
              <p className="mt-1 text-sm text-slate-500">{smallMeta([entry.role, entry.institution, formatDate(entry.dateConsulted)])}</p>
            </div>
            <div className="flex flex-wrap gap-2">{badge(entry.entryType)}{badge(entry.statusOfRecommendation)}</div>
          </div>
          <InfoGrid items={[
            { label: "Doctor name", value: entry.doctorName },
            { label: "Role", value: entry.role },
            { label: "Institution", value: entry.institution },
            { label: "Phone", value: entry.phone },
            { label: "Email", value: entry.email },
            { label: "Date consulted", value: formatDate(entry.dateConsulted) },
            { label: "Reason involved", value: entry.reasonInvolved },
            { label: "Recommendation summary", value: entry.recommendationSummary },
            { label: "Whether it differs from current plan", value: entry.differsFromCurrentPlan },
            { label: "Status of recommendation", value: entry.statusOfRecommendation },
            { label: "Follow-up needed", value: entry.followUpNeeded },
            { label: "Notes", value: entry.notes },
          ]} />
          <RecordActions editHref={`/patients/${patientId}/doctors-opinions/${entry.id}/edit`} deleteAction={deleteDoctorOpinionAction.bind(null, patientId, entry.id)} />
        </CardShell>
      ))}
    </div>
  );
}

function MiniField({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-slate-100">
      <div className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-slate-900">{empty(value)}</div>
    </div>
  );
}

function FilterSelect({ name, label, value, options }: { name: string; label: string; value?: string; options: { label: string; value: string }[] }) {
  return (
    <label>
      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span>
      <select name={name} defaultValue={value ?? ""} className="mt-1 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-100">
        <option value="">Any</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

function FilterInput({ name, label, type, value }: { name: string; label: string; type: string; value?: string }) {
  return (
    <label>
      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span>
      <input name={name} type={type} defaultValue={value ?? ""} className="mt-1 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-100" />
    </label>
  );
}
