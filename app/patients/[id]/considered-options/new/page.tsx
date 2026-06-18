import { createConsideredOptionAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { consideredOptionFields } from "@/lib/fields";

export default async function NewConsideredOptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params;
  const patientId = Number(idParam);
  return (
    <EntityForm
      title="Add considered option"
      description="Use this for options discussed but not currently being done. Do not mix these into the current plan."
      fields={consideredOptionFields}
      action={createConsideredOptionAction.bind(null, patientId)}
      submitLabel="Save considered option"
      cancelHref={`/patients/${patientId}`}
      initialData={{ currentStatus: "Not current plan" }}
    >
      <label className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950">
        <input className="mt-1 h-5 w-5" type="checkbox" name="addToTimeline" />
        <span>
          <strong>Add this considered option to the timeline?</strong>
          <span className="mt-1 block text-sky-800">This creates a dated history entry while keeping the option separate from the current treatment plan.</span>
        </span>
      </label>
    </EntityForm>
  );
}
