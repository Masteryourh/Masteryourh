import { AuditGeneral } from "@/components/master/AuditGeneral";

export const metadata = { title: "Audit General" };

/** MASTER / Audit General: registru transversal, doar citire (date demo). */
export default function AuditPage() {
  return <AuditGeneral />;
}
