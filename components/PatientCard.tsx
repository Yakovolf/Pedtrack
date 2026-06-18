import Link from "next/link";
import { formatDate, overdueByDate, patientAge } from "@/lib/format";

type PatientCardProps = {
  patient: any;
  compact?: boolean;
};

export function PatientCard({ patient, compact = false }: PatientCardProps) {
  const openTasks = patient.tasks?.filter((task: any) => !["Done", "Canceled"].includes(task.status)).length ?? 0;
  const overdueTasks = patient.tasks?.filter((task: any) => task.status === "Overdue" || overdueByDate(task.dueDate, task.status)).length ?? 0;
  const latestDiagnosis = patient.diagnosisDetails?.[0];
  const currentPlan = patient.treatmentPlans?.[0];
  const lastTimeline = patient.timelineEntries?.[0];

  return (
    <Link
      href={`/patients/${patient.id}`}
      className="block touch-manipulation rounded-3xl border border-slate-200 bg-white p-5 shadow-soft transition hover:border-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-200"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-950">
            {patient.firstName} {patient.lastName}
          </h2>
          <p className="mt-1 text-base text-slate-500">
            DOB {formatDate(patient.dateOfBirth)} · {patientAge(patient.dateOfBirth)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">{patient.caseStatus}</span>
          {overdueTasks ? <span className="rounded-full bg-rose-100 px-3 py-1 text-sm font-bold text-rose-700">{overdueTasks} overdue</span> : null}
        </div>
      </div>

      <div className={`mt-5 grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3"}`}>
        <Mini label="Diagnosis" value={latestDiagnosis?.primaryDiagnosis || "Not entered"} />
        <Mini label="Disease status" value={patient.currentDiseaseStatus || latestDiagnosis?.diseaseStatus || "Not entered"} />
        <Mini label="Current phase" value={currentPlan?.currentPhase || "Not entered"} />
        <Mini label="Hospital" value={patient.primaryHospital || "Not entered"} />
        <Mini label="Primary oncologist" value={patient.primaryOncologist || "Not entered"} />
        <Mini label="Next treatment" value={formatDate(currentPlan?.nextTreatmentDate)} />
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="rounded-2xl border border-slate-100 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Next step</div>
          <p className="mt-1 line-clamp-2 text-base font-medium text-slate-800">{patient.nextStep || "No next step entered"}</p>
        </div>
        <div className="rounded-2xl border border-slate-100 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tasks / timeline</div>
          <p className="mt-1 text-base font-bold text-slate-900">
            {openTasks} open · {overdueTasks} overdue
          </p>
          <p className="mt-1 text-sm text-slate-500">Last update: {formatDate(lastTimeline?.eventDate)}</p>
        </div>
      </div>
    </Link>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 line-clamp-2 text-base font-semibold text-slate-900">{value}</div>
    </div>
  );
}
