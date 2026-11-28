"use client";

import { useActionState } from "react";
import { confirmCareAction, type CareFormState } from "@/app/(panou)/cont/gospodar/ingrijire-actions";

const initial: CareFormState = { status: "idle" };

/**
 * Butonul mare „Făcut” al unui pas de îngrijire, cu observația opțională ascunsă sub „Am ceva de spus”: gospodarul nu
 * scrie nimic decât dacă vrea.
 */
export function CareTaskForm({ lotCode, task }: { lotCode: string; task: string }) {
  const [state, action, pending] = useActionState(confirmCareAction, initial);
  return (
    <form action={action} className="mt-2" data-care-form={task}>
      <input type="hidden" name="lotCode" value={lotCode} />
      <input type="hidden" name="task" value={task} />
      <details className="group">
        <summary className="cursor-pointer list-none text-xs text-slate-500 underline-offset-2 hover:underline">Am ceva de spus</summary>
        <label className="mt-2 block text-xs font-medium text-slate-600" htmlFor={`nota-${lotCode}-${task}`}>
          Observație (opțional, o vede managerul local)
        </label>
        <textarea
          id={`nota-${lotCode}-${task}`}
          name="note"
          rows={2}
          maxLength={500}
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          placeholder="Ex.: doi pui mai slabi, i-am separat."
        />
      </details>
      <button
        type="submit"
        disabled={pending}
        className="mt-2 w-full rounded-xl bg-slate-900 px-4 py-3 text-base font-semibold text-white disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Se salvează…" : "Făcut"}
      </button>
      {state.status === "error" && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
