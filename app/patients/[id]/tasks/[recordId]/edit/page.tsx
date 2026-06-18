import { notFound } from "next/navigation";
import { updateTaskAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { simpleTaskFields } from "@/lib/fields";
import { inputDateTimeValue } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function EditTaskPage({ params }: { params: Promise<{ id: string; recordId: string }> }) {
  const { id: idParam, recordId } = await params;
  const patientId = Number(idParam);
  const id = Number(recordId);
  const record = await prisma.task.findFirst({ where: { id, patientId } });
  if (!record) notFound();

  return (
    <EntityForm
      title="Edit task / reminder"
      fields={simpleTaskFields}
      action={updateTaskAction.bind(null, patientId, id)}
      submitLabel="Save task"
      cancelHref={`/patients/${patientId}`}
      initialData={record}
    >
      <input type="hidden" name="relatedTimelineEntryId" value={record.relatedTimelineEntryId ?? ""} />
      <input type="hidden" name="relatedDoctorOpinionId" value={record.relatedDoctorOpinionId ?? ""} />
      <input type="hidden" name="relatedConsideredOptionId" value={record.relatedConsideredOptionId ?? ""} />
      <input type="hidden" name="completionNote" value={record.completionNote ?? ""} />
      <input type="hidden" name="completedAt" value={inputDateTimeValue(record.completedAt)} />
      <input type="hidden" name="calendarEventId" value={record.calendarEventId ?? ""} />
    </EntityForm>
  );
}
