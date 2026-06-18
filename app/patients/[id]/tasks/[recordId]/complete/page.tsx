import Link from "next/link";
import { notFound } from "next/navigation";
import { completeTaskAction } from "@/app/actions";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function CompleteTaskPage({ params }: { params: Promise<{ id: string; recordId: string }> }) {
  const { id: idParam, recordId } = await params;
  const patientId = Number(idParam);
  const id = Number(recordId);
  const task = await prisma.task.findFirst({ where: { id, patientId } });
  if (!task) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link className="text-sm font-medium text-slate-500 hover:text-slate-900" href={`/patients/${patientId}`}>
        ← Back to patient
      </Link>
      <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">Complete task</h1>
        <div className="mt-4 rounded-2xl bg-slate-50 p-4">
          <div className="text-base font-bold text-slate-950">{task.title}</div>
          <div className="mt-1 text-sm text-slate-500">Due {formatDate(task.dueDate)} · Owner {task.owner || "—"} · {task.category || "No category"}</div>
          {task.details ? <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{task.details}</p> : null}
        </div>

        <form action={completeTaskAction.bind(null, patientId, id)} className="mt-6">
          <label className="block">
            <span className="text-base font-semibold text-slate-800">Completion note</span>
            <textarea name="completionNote" rows={5} className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4 py-3 text-base outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-100" placeholder="What was completed? What still needs to be clarified, if anything?" />
          </label>
          <label className="mt-5 flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950">
            <input className="mt-1 h-5 w-5" type="checkbox" name="createTimelineEntry" defaultChecked />
            <span>
              <strong>Create a timeline entry for this completed task?</strong>
              <span className="mt-1 block text-sky-800">This keeps the case history updated without showing completed tasks in the open-task list.</span>
            </span>
          </label>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link className="touch-manipulation rounded-2xl border border-slate-200 px-5 py-3 text-center text-base font-semibold text-slate-700 hover:bg-slate-50" href={`/patients/${patientId}`}>
              Cancel
            </Link>
            <button className="touch-manipulation rounded-2xl bg-slate-950 px-6 py-3 text-base font-semibold text-white hover:bg-slate-800" type="submit">
              Mark done
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
