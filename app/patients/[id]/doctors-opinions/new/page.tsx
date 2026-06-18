import { createDoctorOpinionAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { doctorOpinionFields } from "@/lib/fields";

export default async function NewDoctorOpinionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params;
  const patientId = Number(idParam);
  return (
    <EntityForm
      title="Add doctor or opinion"
      description="Choose the entry type carefully so primary team, other doctors, and second opinions stay separate."
      fields={doctorOpinionFields}
      action={createDoctorOpinionAction.bind(null, patientId)}
      submitLabel="Save doctor/opinion"
      cancelHref={`/patients/${patientId}`}
      initialData={{ entryType: "Other doctor involved", statusOfRecommendation: "Unknown" }}
    >
      <label className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950">
        <input className="mt-1 h-5 w-5" type="checkbox" name="addToTimeline" />
        <span>
          <strong>Add this to the timeline?</strong>
          <span className="mt-1 block text-sky-800">Use this especially for second opinions or outside recommendations so the consultation appears in the case history.</span>
        </span>
      </label>
    </EntityForm>
  );
}
