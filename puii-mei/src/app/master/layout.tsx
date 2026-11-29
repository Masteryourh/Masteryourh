import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireUser } from "@/server/session";
import { MasterShell } from "@/components/master/MasterShell";
import "./master.css";

export const metadata: Metadata = { title: { default: "MASTER", template: "%s · MASTER" }, robots: { index: false, follow: false } };

/** Consola MASTER (ADR-003): doar pentru admin; autorizarea rămâne pe server, pe fiecare pagină și acțiune. */
export default async function MasterLayout({ children }: { children: ReactNode }) {
  await requireUser(["admin"], "/master");
  return <MasterShell>{children}</MasterShell>;
}
