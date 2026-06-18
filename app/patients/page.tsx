import Link from "next/link";
import { PatientCard } from "@/components/PatientCard";
import { daysSince, empty, formatDate, overdueByDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

function unique(values: (string | null | undefined)[]) {
  return Array.from(new Set(values.filter(Boolean) as string[])).sort((a, b) => a.localeCompare(b));
}

function selected(value: string | undefined, target: string) {
  return value === target;
}

function hasOpenTask(patient: any) {
  return patient.tasks.some((task: any) => !["Done", "Canceled"].includes(task.status));
}

function hasOverdueTask(patient: any) {
  return patient.tasks.some((task: any) => task.status === "Overdue" || overdueByDate(task.dueDate, task.status));
}

function latestTimelineDate(patient: any) {
  return patient.timelineEntries[0]?.eventDate ?? null;
}

function pendingMolecular(patient: any) {
  return patient.diagnosisDetails.some((entry: any) => ["Sent", "Pending", "Partially resulted"].includes(entry.molecularTestingStatus ?? ""));
}

export default async function PatientsDashboard({
  searchParams,
}: {
  searchParams: Promise<{
    caseView?: string;
    diagnosis?: string;
    diseaseStatus?: string;
    treatmentPhase?: string;
    hospital?: string;
    oncologist?: string;
    hasOpenTasks?: string;
    hasOverdueTasks?: string;
    hasSecondOpinion?: string;
    hasConsideredOptions?: string;
    hasPendingMolecular?: string;
    notUpdatedDays?: string;
  }>;
}) {
  const params = await searchParams;
  const caseView = params.caseView || "active";
  const notUpdatedDays = params.notUpdatedDays ? Number.parseInt(params.notUpdatedDays, 10) : null;

  const patients = await prisma.patient.findMany({
    orderBy: [{ caseStatus: "asc" }, { updatedAt: "desc" }],
    include: {
      diagnosisDetails: { orderBy: { updatedAt: "desc" } },
      treatmentPlans: { orderBy: { updatedAt: "desc" } },
      doctorsOpinions: { orderBy: { updatedAt: "desc" } },
      consideredOptions: { orderBy: { updatedAt: "desc" } },
      tasks: { orderBy: [{ dueDate: "asc" }, { updatedAt: "desc" }] },
      timelineEntries: { orderBy: { eventDate: "desc" } },
    },
  });

  const diagnoses = unique(patients.flatMap((patient) => patient.diagnosisDetails.map((entry) => entry.primaryDiagnosis)));
  const diseaseStatuses = unique(patients.flatMap((patient) => [patient.currentDiseaseStatus, ...patient.diagnosisDetails.map((entry) => entry.diseaseStatus)]));
  const treatmentPhases = unique(patients.flatMap((patient) => patient.treatmentPlans.map((plan) => plan.currentPhase)));
  const hospitals = unique(patients.map((patient) => patient.primaryHospital));
  const oncologists = unique(patients.map((patient) => patient.primaryOncologist));

  const allTasks = patients.flatMap((patient) => patient.tasks.map((task) => ({ ...task, patient })));
  const openTaskCount = allTasks.filter((item) => !["Done", "Canceled"].includes(item.status)).length;
  const overdueTasks = allTasks
    .filter((item) => item.status === "Overdue" || overdueByDate(item.dueDate, item.status))
    .sort((a, b) => (a.dueDate?.getTime() ?? 0) - (b.dueDate?.getTime() ?? 0));

  const filtered = patients.filter((patient) => {
    const diagnosisMatch = !params.diagnosis || patient.diagnosisDetails.some((entry) => entry.primaryDiagnosis === params.diagnosis);
    const diseaseMatch = !params.diseaseStatus || patient.currentDiseaseStatus === params.diseaseStatus || patient.diagnosisDetails.some((entry) => entry.diseaseStatus === params.diseaseStatus);
    const phaseMatch = !params.treatmentPhase || patient.treatmentPlans.some((plan) => plan.currentPhase === params.treatmentPhase);
    const hospitalMatch = !params.hospital || patient.primaryHospital === params.hospital;
    const oncologistMatch = !params.oncologist || patient.primaryOncologist === params.oncologist;
    const openTaskMatch = !params.hasOpenTasks || hasOpenTask(patient);
    const overdueTaskMatch = !params.hasOverdueTasks || hasOverdueTask(patient);
    const secondOpinionMatch = !params.hasSecondOpinion || patient.doctorsOpinions.some((entry) => entry.entryType === "Second opinion");
    const consideredMatch = !params.hasConsideredOptions || patient.consideredOptions.length > 0;
    const molecularMatch = !params.hasPendingMolecular || pendingMolecular(patient);
    const days = daysSince(latestTimelineDate(patient));
    const notUpdatedMatch = !notUpdatedDays || days === null || days >= notUpdatedDays;

    const caseMatch =
      caseView === "all" ||
      (caseView === "closedArchived" ? ["Closed", "Archived"].includes(patient.caseStatus) : patient.caseStatus === "Active");

    return caseMatch && diagnosisMatch && diseaseMatch && phaseMatch && hospitalMatch && oncologistMatch && openTaskMatch && overdueTaskMatch && secondOpinionMatch && consideredMatch && molecularMatch && notUpdatedMatch;
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">All Patients Dashboard</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">30-second case overview</h1>
          <p className="mt-3 max-w-3xl text-base text-slate-600">
            Active cases show by default. Cards are optimized for tablet portrait and landscape use without horizontal scrolling.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Link className="touch-manipulation rounded-2xl border border-slate-200 bg-white px-5 py-3 text-center text-base font-semibold text-slate-700 hover:bg-white focus:outline-none focus:ring-4 focus:ring-slate-200" href="/search">
            Search
          </Link>
          <Link className="touch-manipulation rounded-2xl bg-slate-950 px-5 py-3 text-center text-base font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200" href="/patients/new">
            Add patient
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total cases" value={patients.length} />
        <Stat label="Active" value={patients.filter((patient) => patient.caseStatus === "Active").length} />
        <Stat label="Open tasks" value={openTaskCount} />
        <Stat label="Overdue tasks" value={overdueTasks.length} />
      </div>

      <section className="mt-8 rounded-3xl border border-rose-200 bg-rose-50 p-5 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-rose-950">Overdue tasks across all patients</h2>
            <p className="mt-1 text-base text-rose-800">Visible here so overdue follow-up is not buried inside individual cases.</p>
          </div>
          <Link className="touch-manipulation rounded-2xl bg-white px-5 py-3 text-center text-base font-semibold text-rose-800 ring-1 ring-rose-200 focus:outline-none focus:ring-4 focus:ring-rose-100" href="/patients?caseView=all&hasOverdueTasks=on">
            Filter cases with overdue tasks
          </Link>
        </div>
        {overdueTasks.length ? (
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {overdueTasks.map((item) => (
              <div key={`${item.patientId}-${item.id}`} className="rounded-2xl bg-white p-4 ring-1 ring-rose-100">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <Link className="text-lg font-bold text-slate-950 hover:underline" href={`/patients/${item.patientId}#tasks`}>
                      {item.title}
                    </Link>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.patient.firstName} {item.patient.lastName} · Due {formatDate(item.dueDate)} · Owner {empty(item.owner)}
                    </p>
                  </div>
                  <Link className="touch-manipulation rounded-2xl bg-slate-950 px-4 py-3 text-center text-sm font-bold text-white" href={`/patients/${item.patientId}/tasks/${item.id}/complete`}>
                    Mark done
                  </Link>
                </div>
                {item.details ? <p className="mt-3 line-clamp-2 text-sm text-slate-700">{item.details}</p> : null}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl bg-white p-4 text-base font-medium text-slate-700 ring-1 ring-slate-100">No overdue tasks.</div>
        )}
      </section>

      <form className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-soft" action="/patients">
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
          <label>
            <span className="text-base font-semibold text-slate-800">Case view</span>
            <select name="caseView" defaultValue={caseView} className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4 py-3 text-base outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-100">
              <option value="active">Active cases</option>
              <option value="closedArchived">Closed / archived cases</option>
              <option value="all">All cases</option>
            </select>
          </label>
          <SelectFilter name="diagnosis" label="Diagnosis" value={params.diagnosis} options={diagnoses} />
          <SelectFilter name="diseaseStatus" label="Disease status" value={params.diseaseStatus} options={diseaseStatuses} />
          <SelectFilter name="treatmentPhase" label="Treatment phase" value={params.treatmentPhase} options={treatmentPhases} />
          <SelectFilter name="hospital" label="Primary hospital" value={params.hospital} options={hospitals} />
          <SelectFilter name="oncologist" label="Primary oncologist" value={params.oncologist} options={oncologists} />
          <label>
            <span className="text-base font-semibold text-slate-800">Not updated in X days</span>
            <input name="notUpdatedDays" defaultValue={params.notUpdatedDays ?? ""} type="number" min="1" placeholder="e.g. 14" className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4 py-3 text-base outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-100" />
          </label>
          <div className="grid gap-2 rounded-2xl bg-slate-50 p-4 md:col-span-3 xl:col-span-4">
            <span className="text-base font-semibold text-slate-800">Quick filters</span>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              <Checkbox name="hasOpenTasks" label="Has open tasks" checked={selected(params.hasOpenTasks, "on")} />
              <Checkbox name="hasOverdueTasks" label="Has overdue tasks" checked={selected(params.hasOverdueTasks, "on")} />
              <Checkbox name="hasSecondOpinion" label="Has second opinion" checked={selected(params.hasSecondOpinion, "on")} />
              <Checkbox name="hasConsideredOptions" label="Has considered options" checked={selected(params.hasConsideredOptions, "on")} />
              <Checkbox name="hasPendingMolecular" label="Has pending molecular testing" checked={selected(params.hasPendingMolecular, "on")} />
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button className="touch-manipulation rounded-2xl bg-slate-950 px-6 py-3 text-base font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200" type="submit">Apply filters</button>
          <Link className="touch-manipulation rounded-2xl border border-slate-200 px-6 py-3 text-center text-base font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200" href="/patients">Reset</Link>
        </div>
      </form>

      <div className="mt-6 text-base font-semibold text-slate-600">Showing {filtered.length} case{filtered.length === 1 ? "" : "s"}</div>

      <div className="mt-4 grid gap-5 xl:grid-cols-2">
        {filtered.map((patient) => (
          <PatientCard key={patient.id} patient={patient} />
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-xl font-bold text-slate-950">No matching cases</h2>
          <p className="mt-2 text-slate-600">Try a broader filter or reset to active cases.</p>
        </div>
      ) : null}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className="text-base font-semibold text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-bold text-slate-950">{value}</div>
    </div>
  );
}

function SelectFilter({ name, label, value, options }: { name: string; label: string; value?: string; options: string[] }) {
  return (
    <label>
      <span className="text-base font-semibold text-slate-800">{label}</span>
      <select name={name} defaultValue={value ?? ""} className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4 py-3 text-base outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-100">
        <option value="">Any</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function Checkbox({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="flex min-h-12 touch-manipulation items-center gap-3 rounded-2xl bg-white px-4 py-3 text-base font-semibold text-slate-700 ring-1 ring-slate-200">
      <input className="h-5 w-5" type="checkbox" name={name} defaultChecked={checked} />
      {label}
    </label>
  );
}
