import { notFound } from "next/navigation";
import { updateTimelineEntryAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { simpleTimelineEntryFields } from "@/lib/fields";
import { prisma } from "@/lib/prisma";

export default async function EditTimelineEntryPage({ params }: { params: Promise<{ id: string; recordId: string }> }) {
  const { id: idParam, recordId } = await params;
  const patientId = Number(idParam);
  const id = Number(recordId);
  const record = await prisma.timelineEntry.findFirst({ where: { id, patientId } });
  if (!record) notFound();

  return (
    <EntityForm
      title="Edit timeline entry"
      fields={simpleTimelineEntryFields}
      action={updateTimelineEntryAction.bind(null, patientId, id)}
      submitLabel="Save timeline entry"
      cancelHref={`/patients/${patientId}`}
      initialData={record}
    >
      <input type="hidden" name="relatedTaskId" value={record.relatedTaskId ?? ""} />
      <input type="hidden" name="relatedDoctorOpinionId" value={record.relatedDoctorOpinionId ?? ""} />
      <input type="hidden" name="relatedConsideredOptionId" value={record.relatedConsideredOptionId ?? ""} />
    </EntityForm>
  );
}
