import { PanelShell } from "@/components/panel/PanelShell";
import type { PanelNavItem } from "@/components/panel/PanelNav";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

/** Telecomanda clientului: pe telefon „Comanda mea · Creștere · Ajutor” în bara de jos. */
export default async function ClientLayout({ children }: LayoutProps<"/cont/client">) {
  const user = await requireUser(["client"], "/cont/client");
  const items: PanelNavItem[] = [
    { href: "/cont/client", label: "Comanda mea", short: "Comanda mea", icon: "comenzi", exact: true, tab: true },
    { href: "/cont/client/crestere", label: "Creștere", short: "Creștere", icon: "crestere", tab: true },
    { href: "/cont/client/ajutor", label: "Ajutor", short: "Ajutor", icon: "ajutor", tab: true },
  ];
  // nav-permis: întoarcerea explicită în Admin (doar pentru administrator).
  if (user.role === "admin") items.push({ href: "/admin", label: "← Panou admin", short: "Admin", icon: "inapoi" });
  return (
    <PanelShell user={user} title="Contul clientului" home="/cont/client" items={items} rail>
      {children}
    </PanelShell>
  );
}
