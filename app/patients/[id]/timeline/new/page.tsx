import { createTimelineEntryAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { simpleTimelineEntryFields } from "@/lib/fields";

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export default async function NewTimelineEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params;
  const patientId = Number(idParam);
  return (
    <EntityForm
      title="Add timeline entry"
      description="Capture what happened, source, and any follow-up that still needs verification. If follow-up is entered, the case page will prompt you to create a task."
      fields={simpleTimelineEntryFields}
      action={createTimelineEntryAction.bind(null, patientId)}
      submitLabel="Save timeline entry"
      cancelHref={`/patients/${patientId}`}
      initialData={{ eventDate: todayInputValue(), category: "Other", source: "Needs verification" }}
    />
  );
}
