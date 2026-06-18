import { notFound } from "next/navigation";
import { updateConsideredOptionAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { consideredOptionFields } from "@/lib/fields";
import { prisma } from "@/lib/prisma";

export default async function EditConsideredOptionPage({ params }: { params: Promise<{ id: string; recordId: string }> }) {
  const { id: idParam, recordId } = await params;
  const patientId = Number(idParam);
  const id = Number(recordId);
  const record = await prisma.consideredOption.findFirst({ where: { id, patientId } });
  if (!record) notFound();

  return (
    <EntityForm
      title="Edit considered option"
      fields={consideredOptionFields}
      action={updateConsideredOptionAction.bind(null, patientId, id)}
      submitLabel="Save considered option"
      cancelHref={`/patients/${patientId}`}
      initialData={record}
    />
  );
}
