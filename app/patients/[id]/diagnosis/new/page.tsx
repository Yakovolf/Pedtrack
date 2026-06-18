import { createDiagnosisDetailAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { diagnosisFields } from "@/lib/fields";

export default async function NewDiagnosisPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params;
  const patientId = Number(idParam);
  return (
    <EntityForm
      title="Add diagnosis details"
      description="Record diagnosis and disease details as facts to verify with the treating team."
      fields={diagnosisFields}
      action={createDiagnosisDetailAction.bind(null, patientId)}
      submitLabel="Save diagnosis details"
      cancelHref={`/patients/${patientId}`}
      initialData={{ molecularTestingStatus: "Unknown", targetableFindings: "Unclear" }}
    />
  );
}
