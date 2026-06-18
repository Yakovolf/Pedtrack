import { EntityForm } from "@/components/EntityForm";
import { createPatientAction } from "@/app/actions";
import { patientFields } from "@/lib/fields";

export default function NewPatientPage() {
  return (
    <EntityForm
      title="Add patient"
      description="Enter only the coordination details needed for the case tracker. Do not upload files or store unnecessary sensitive information."
      fields={patientFields}
      action={createPatientAction}
      submitLabel="Create patient"
      cancelHref="/patients"
      initialData={{ caseStatus: "Active" }}
    />
  );
}
