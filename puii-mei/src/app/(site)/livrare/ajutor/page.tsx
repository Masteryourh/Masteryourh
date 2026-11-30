import { RoleHelp } from "@/components/docs/RoleHelp";
import { ROLE_MANUAL } from "@/server/docs/center";

export const metadata = { title: "Ajutor curier", robots: { index: false, follow: false } };

/** Ajutorul curierului (fără cont, acces pe tură): manualul M06 din Documentation Center. */
export default async function CourierHelp() {
  return <RoleHelp file={ROLE_MANUAL.curier} />;
}
