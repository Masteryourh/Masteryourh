import type { User } from "@/lib/domain";
import { demoMode } from "@/server/demo-env";
import { backToMaster } from "@/app/master/demo/actions";

/** Bara „Perspectivă DEMO”: apare doar în mediul DEMO, pe conturile DEMO; revine la MASTER (sesiunea adminului). */
export async function DemoPerspectiveBar({ user }: { user: User }) {
  if (!user.demo || !(await demoMode())) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900" role="status" data-demo-perspective>
      <span>Perspectivă DEMO: {user.name} ({user.role}) — date fictive.</span>
      <form action={backToMaster} className="ml-auto">
        <button className="rounded-md bg-slate-900 px-3 py-1 text-xs font-bold text-white">← Înapoi la MASTER</button>
      </form>
    </div>
  );
}
