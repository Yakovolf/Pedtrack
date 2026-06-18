import { notFound } from "next/navigation";
import { updateDiagnosisDetailAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { diagnosisFields } from "@/lib/fields";
import { prisma } from "@/lib/prisma";

export default async function EditDiagnosisPage({ params }: { params: Promise<{ id: string; recordId: string }> }) {
  const { id: idParam, recordId } = await params;
  const patientId = Number(idParam);
  const id = Number(recordId);
  const record = await prisma.diagnosisDetail.findFirst({ where: { id, patientId } });
  if (!record) notFound();

  return (
    <EntityForm
      title="Edit diagnosis details"
      fields={diagnosisFields}
      action={updateDiagnosisDetailAction.bind(null, patientId, id)}
      submitLabel="Save diagnosis details"
      cancelHref={`/patients/${patientId}`}
      initialData={record}
    />
  );
}
