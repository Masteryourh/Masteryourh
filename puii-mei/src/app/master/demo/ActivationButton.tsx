"use client";

import { useActionState } from "react";
import { activationLink, type ActivationState } from "./actions";

/** Butonul „Link de activare”: linkul apare o singură dată, doar în această pagină; la reîncărcare dispare. */
export function ActivationButton({ userId, username, origin }: { userId: string; username: string; origin: string }) {
  const [state, action, pending] = useActionState<ActivationState, FormData>(activationLink, { status: "idle" });
  return (
    <form action={action} className="contents">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="username" value={username} />
      <button className="m-chip" disabled={pending} aria-label={`Link de activare ${username}`}>Link de activare</button>
      {state.status === "done" && (
        <span role="status" className="basis-full rounded-lg border-2 border-cyan-400 p-2 text-xs" data-activation-link>
          Afișat o singură dată, valabil 7 zile: <span className="break-all font-mono">{origin}/cont/activare/{state.token}</span>
        </span>
      )}
    </form>
  );
}
