import { RoleHelp } from "@/components/docs/RoleHelp";
import { ROLE_MANUAL } from "@/server/docs/center";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ajutor", robots: { index: false, follow: false } };

/** Ajutor: manualul profilului din Documentation Center (D05). */
export default async function HelpPage() {
  await requireUser(["client"], "/cont/client/ajutor");
  return <RoleHelp file={ROLE_MANUAL["client"] ?? ROLE_MANUAL.client} />;
}
