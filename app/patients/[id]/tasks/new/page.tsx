import { createTaskAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { simpleTaskFields } from "@/lib/fields";
import { prisma } from "@/lib/prisma";

export default async function NewTaskPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ fromTimeline?: string }>;
}) {
  const { id: idParam } = await params;
  const { fromTimeline } = await searchParams;
  const patientId = Number(idParam);
  const timelineEntryId = fromTimeline ? Number(fromTimeline) : null;
  const timelineEntry = timelineEntryId
    ? await prisma.timelineEntry.findFirst({ where: { id: timelineEntryId, patientId } })
    : null;

  const initialData = timelineEntry
    ? {
        status: "Open",
        owner: "Me",
        title: `Follow up: ${timelineEntry.title}`,
        details: timelineEntry.followUpNeeded || timelineEntry.details || "",
        category: "After-appointment follow-up",
      }
    : { status: "Open", owner: "Me" };

  return (
    <EntityForm
      title="Add task / reminder"
      description={timelineEntry ? "Create a task from the selected timeline follow-up." : "Track the next operational step, owner, due date, and reminder. This prototype intentionally has no urgency field."}
      fields={simpleTaskFields}
      action={createTaskAction.bind(null, patientId)}
      submitLabel="Save task"
      cancelHref={`/patients/${patientId}`}
      initialData={initialData}
    >
      {timelineEntry ? <input type="hidden" name="relatedTimelineEntryId" value={timelineEntry.id} /> : null}
      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
        Calendar note: reminders stay inside this prototype for now. Future calendar sync should avoid patient names by default.
      </div>
    </EntityForm>
  );
}
