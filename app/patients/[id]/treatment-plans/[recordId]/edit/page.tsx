import { notFound } from "next/navigation";
import { updateTreatmentPlanAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { treatmentPlanFields } from "@/lib/fields";
import { prisma } from "@/lib/prisma";

export default async function EditTreatmentPlanPage({ params }: { params: Promise<{ id: string; recordId: string }> }) {
  const { id: idParam, recordId } = await params;
  const patientId = Number(idParam);
  const id = Number(recordId);
  const record = await prisma.treatmentPlan.findFirst({ where: { id, patientId } });
  if (!record) notFound();

  return (
    <EntityForm
      title="Edit treatment plan"
      fields={treatmentPlanFields}
      action={updateTreatmentPlanAction.bind(null, patientId, id)}
      submitLabel="Save treatment plan"
      cancelHref={`/patients/${patientId}`}
      initialData={record}
    />
  );
}
