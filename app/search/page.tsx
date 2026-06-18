import Link from "next/link";
import { PatientCard } from "@/components/PatientCard";
import { caseStatuses } from "@/lib/options";
import { prisma } from "@/lib/prisma";

function includes(value: unknown, query: string) {
  return String(value ?? "").toLowerCase().includes(query.toLowerCase());
}

function unique(values: (string | null | undefined)[]) {
  return Array.from(new Set(values.filter(Boolean) as string[])).sort((a, b) => a.localeCompare(b));
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; caseStatus?: string; diseaseStatus?: string; hospital?: string; oncologist?: string }> }) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const caseStatus = params.caseStatus?.trim() ?? "";
  const diseaseStatus = params.diseaseStatus?.trim() ?? "";
  const hospital = params.hospital?.trim() ?? "";
  const oncologist = params.oncologist?.trim() ?? "";

  const patients = await prisma.patient.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      diagnosisDetails: { orderBy: { updatedAt: "desc" } },
      treatmentPlans: { orderBy: { updatedAt: "desc" } },
      doctorsOpinions: { orderBy: { updatedAt: "desc" } },
      consideredOptions: { orderBy: { updatedAt: "desc" } },
      tasks: { orderBy: { dueDate: "asc" } },
      timelineEntries: { orderBy: { eventDate: "desc" } },
    },
  });

  const diseaseStatuses = unique(patients.flatMap((patient) => [patient.currentDiseaseStatus, ...patient.diagnosisDetails.map((entry) => entry.diseaseStatus)]));
  const hospitals = unique(patients.map((patient) => patient.primaryHospital));
  const oncologists = unique(patients.map((patient) => patient.primaryOncologist));

  const filtered = patients.filter((patient) => {
    const searchableValues = [
      patient.firstName,
      patient.lastName,
      `${patient.firstName} ${patient.lastName}`,
      patient.parentNames,
      patient.primaryHospital,
      patient.primaryOncologist,
      patient.currentDiseaseStatus,
      patient.currentSummary,
      patient.mainPendingIssue,
      patient.nextStep,
      ...patient.diagnosisDetails.flatMap((entry) => [
        entry.primaryDiagnosis,
        entry.subDiagnosis,
        entry.stageOrRiskGroup,
        entry.diseaseStatus,
        entry.pathologyNotes,
        entry.cytogenetics,
        entry.mutationsFusions,
        entry.molecularTestingStatus,
        entry.targetableFindings,
        entry.targetedTherapyNotes,
        entry.notes,
      ]),
      ...patient.treatmentPlans.flatMap((plan) => [
        plan.protocolOrRegimen,
        plan.protocolNameOrNumber,
        plan.treatmentType,
        plan.treatmentIntent,
        plan.currentPhase,
        plan.currentCycleDayWeek,
        plan.expectedNextTestOrScan,
        plan.nextDecisionPoint,
        plan.currentPlanSummary,
        plan.whatCouldChangePlan,
        plan.notes,
      ]),
      ...patient.doctorsOpinions.flatMap((entry) => [
        entry.entryType,
        entry.doctorName,
        entry.role,
        entry.institution,
        entry.reasonInvolved,
        entry.recommendationSummary,
        entry.differsFromCurrentPlan,
        entry.statusOfRecommendation,
        entry.followUpNeeded,
        entry.notes,
      ]),
      ...patient.consideredOptions.flatMap((option) => [
        option.optionName,
        option.suggestedBy,
        option.whyConsidered,
        option.currentStatus,
        option.whyNotCurrentPlan,
        option.followUpNeeded,
        option.notes,
      ]),
      ...patient.timelineEntries.flatMap((entry) => [entry.category, entry.title, entry.details, entry.source, entry.followUpNeeded]),
      ...patient.tasks.flatMap((task) => [task.title, task.details, task.category, task.owner, task.status, task.completionNote]),
    ];

    const textMatches = !q || searchableValues.some((value) => includes(value, q));
    const statusMatches = !caseStatus || patient.caseStatus === caseStatus;
    const diseaseMatches = !diseaseStatus || patient.currentDiseaseStatus === diseaseStatus || patient.diagnosisDetails.some((entry) => entry.diseaseStatus === diseaseStatus);
    const hospitalMatches = !hospital || patient.primaryHospital === hospital;
    const oncologistMatches = !oncologist || patient.primaryOncologist === oncologist;
    return textMatches && statusMatches && diseaseMatches && hospitalMatches && oncologistMatches;
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Search / Filter view</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">Find cases quickly</h1>
          <p className="mt-3 max-w-3xl text-base text-slate-600">
            Search across patient names, diagnosis, mutation/fusion text, hospital, doctors, protocols, timeline text, tasks, second opinions, and considered options.
          </p>
        </div>
        <Link className="touch-manipulation rounded-2xl bg-slate-950 px-5 py-3 text-base font-semibold text-white hover:bg-slate-800" href="/patients/new">
          Add patient
        </Link>
      </div>

      <form className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft" action="/search">
        <div className="grid gap-4 md:grid-cols-5">
          <label className="md:col-span-2">
            <span className="text-base font-semibold text-slate-800">Search text</span>
            <input
              className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4 py-3 text-base outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-100"
              name="q"
              defaultValue={q}
              placeholder="Name, diagnosis, mutation, protocol, doctor, task..."
            />
          </label>
          <Select name="caseStatus" label="Case status" value={caseStatus} options={caseStatuses} />
          <Select name="diseaseStatus" label="Disease status" value={diseaseStatus} options={diseaseStatuses} />
          <Select name="hospital" label="Hospital" value={hospital} options={hospitals} />
          <Select name="oncologist" label="Oncologist" value={oncologist} options={oncologists} />
        </div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button className="touch-manipulation rounded-2xl bg-slate-950 px-6 py-3 text-base font-semibold text-white hover:bg-slate-800" type="submit">Apply filters</button>
          <Link className="touch-manipulation rounded-2xl border border-slate-200 px-6 py-3 text-center text-base font-semibold text-slate-700 hover:bg-slate-50" href="/search">Reset</Link>
        </div>
      </form>

      <div className="mt-6 text-base font-semibold text-slate-600">{filtered.length} result{filtered.length === 1 ? "" : "s"}</div>

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        {filtered.map((patient) => (
          <PatientCard key={patient.id} patient={patient} />
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-xl font-bold text-slate-950">No matching cases</h2>
          <p className="mt-2 text-slate-600">Try a broader search term or remove a filter.</p>
        </div>
      ) : null}
    </main>
  );
}

function Select({ name, label, value, options }: { name: string; label: string; value?: string; options: string[] }) {
  return (
    <label>
      <span className="text-base font-semibold text-slate-800">{label}</span>
      <select
        className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4 py-3 text-base outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-100"
        name={name}
        defaultValue={value ?? ""}
      >
        <option value="">Any</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
