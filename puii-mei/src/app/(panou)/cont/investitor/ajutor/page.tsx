import { RoleHelp } from "@/components/docs/RoleHelp";
import { ROLE_MANUAL } from "@/server/docs/center";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ajutor", robots: { index: false, follow: false } };

/** Ajutor: manualul profilului din Documentation Center (D05). */
export default async function HelpPage() {
  await requireUser(["investitor"], "/cont/investitor/ajutor");
  return <RoleHelp file={ROLE_MANUAL["investitor"] ?? ROLE_MANUAL.investitor} />;
}
