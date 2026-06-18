import { notFound } from "next/navigation";
import { updateDoctorOpinionAction } from "@/app/actions";
import { EntityForm } from "@/components/EntityForm";
import { doctorOpinionFields } from "@/lib/fields";
import { prisma } from "@/lib/prisma";

export default async function EditDoctorOpinionPage({ params }: { params: Promise<{ id: string; recordId: string }> }) {
  const { id: idParam, recordId } = await params;
  const patientId = Number(idParam);
  const id = Number(recordId);
  const record = await prisma.doctorOpinion.findFirst({ where: { id, patientId } });
  if (!record) notFound();

  return (
    <EntityForm
      title="Edit doctor or opinion"
      fields={doctorOpinionFields}
      action={updateDoctorOpinionAction.bind(null, patientId, id)}
      submitLabel="Save doctor/opinion"
      cancelHref={`/patients/${patientId}`}
      initialData={record}
    />
  );
}
