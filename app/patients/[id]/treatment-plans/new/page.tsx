import { createTreatmentPlanAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { treatmentPlanFields } from "@/lib/fields";

export default async function NewTreatmentPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params;
  const patientId = Number(idParam);
  return (
    <EntityForm
      title="Add treatment plan"
      description="Use this only for the current treatment plan. Alternatives and outside recommendations belong in their own sections."
      fields={treatmentPlanFields}
      action={createTreatmentPlanAction.bind(null, patientId)}
      submitLabel="Save treatment plan"
      cancelHref={`/patients/${patientId}`}
    />
  );
}
