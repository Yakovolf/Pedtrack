import { notFound } from "next/navigation";
import { EntityForm } from "@/components/EntityForm";
import { updatePatientAction } from "@/app/actions";
import { patientFields } from "@/lib/fields";
import { prisma } from "@/lib/prisma";

export default async function EditPatientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  const patient = await prisma.patient.findUnique({ where: { id } });
  if (!patient) notFound();

  return (
    <EntityForm
      title={`Edit ${patient.firstName} ${patient.lastName}`}
      fields={patientFields}
      action={updatePatientAction.bind(null, id)}
      submitLabel="Save patient"
      cancelHref={`/patients/${id}`}
      initialData={patient}
    />
  );
}
