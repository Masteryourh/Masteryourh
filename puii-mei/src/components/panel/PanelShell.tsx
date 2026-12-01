import { Suspense } from "react";
import Link from "next/link";
import type { User } from "@/lib/domain";
import { roleLabels } from "@/lib/roles";
import { PanelNav, type PanelNavItem } from "./PanelNav";
import { PanelCrumbs } from "./PanelCrumbs";
import { GlassRail } from "./GlassRail";
import { MobileTabBar } from "./MobileTabBar";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { DemoPerspectiveBar } from "@/components/panel/DemoPerspectiveBar";
import { InboxBell } from "./InboxBell";
import { ROLE_THEMES, roleThemeStyle, themeKeyForRole } from "@/lib/themes/role-themes";

/** „Ajutor”: manualul profilului, în același spațiu (adminul → Documentation Center din MASTER). */
const helpHref = (home: string) => (home.startsWith("/cont/") ? `${home}/ajutor` : "/master/docs");

/**
 * Cadrul panoului de control: fără meniul și footer-ul site-ului.
 * Bara laterală (desktop) / bara de secțiuni (telefon), utilizatorul și „Ieșire”.
 */
export function PanelShell({
  user,
  title,
  home,
  items,
  children,
  rail = false,
}: {
  user: User;
  title: string;
  home: string;
  items: PanelNavItem[];
  children: React.ReactNode;
  /** Meniul ca bară îngustă cu iconițe în dreapta ecranului (admin). */
  rail?: boolean;
}) {
  // Tema rolului activ (palete temporare de review, registrul din src/lib/themes/role-themes.ts).
  const themeKey = themeKeyForRole(user.role);
  const theme = { style: roleThemeStyle(themeKey) as React.CSSProperties, "data-role-theme": themeKey };
  const roleChip = (
    <span className="ml-2 inline-flex items-center rounded-full border border-slate-300 px-2 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wider text-slate-600" data-role-chip title={`Paleta: ${ROLE_THEMES[themeKey].palette}`}>
      {ROLE_THEMES[themeKey].role}
    </span>
  );
  if (rail) {
    return (
      // overflow-x-clip: un tabel lat nu are voie să lărgească pagina (pe telefon ar împinge bara de jos în afara
      // ecranului); conținutul lat se derulează în propriul container. „clip” (nu „hidden”) păstrează antetul sticky.
      <div {...theme} className="panou panou-rail flex min-h-dvh flex-1 flex-col overflow-x-clip bg-slate-100 text-slate-900">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 print:hidden sm:px-6 lg:px-8">
          <Link href={home} className="min-w-0">
            <span className="block text-sm font-bold">Puii mei{roleChip}</span>
            <span className="block truncate text-xs text-slate-500">{title}</span>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden text-right sm:block">
              <span className="block text-xs font-semibold">{user.name}</span>
              <span className="block text-[11px] text-slate-500">{roleLabels[user.role]}</span>
            </span>
            <Suspense fallback={null}>
              <InboxBell userId={user.id} href={home === "/admin" ? "/admin/notificari" : "/notificari"} />
            </Suspense>
            <Link href={helpHref(home)} className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold" data-help-link>Ajutor</Link>
            <a href="/" target="_blank" rel="noopener noreferrer" className="hidden text-xs text-slate-500 underline hover:text-slate-800 md:inline">Deschide website ↗</a>
            <ThemeToggle className="h-8 w-8 rounded-md border border-slate-300 bg-white hover:bg-slate-100" />
            <form action="/cont/iesire" method="post">
              <button className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-100">Ieșire</button>
            </form>
          </div>
        </header>
        <DemoPerspectiveBar user={user} />
        {/* Telefon: bara de jos ca într-o aplicație; de la sm în sus: bara „sticlă” flotantă (restrânsă / extinsă). */}
        <GlassRail items={items} label={title} userName={user.name} userRole={roleLabels[user.role]} />
        <main id="continut" className="min-w-0 flex-1 pb-[calc(env(safe-area-inset-bottom)+6rem)] sm:pb-10">
          <Suspense fallback={null}><PanelCrumbs /></Suspense>
          {children}
        </main>
        <MobileTabBar items={items} label={title} />
      </div>
    );
  }
  return (
    <div {...theme} className={`panou flex min-h-dvh flex-1 flex-col bg-slate-100 text-slate-900 lg:flex-row`}>
      <aside className="border-b border-slate-200 bg-slate-50 print:hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:block lg:py-5">
          <Link href={home} className="block">
            <span className="block text-sm font-bold">Puii mei{roleChip}</span>
            <span className="block text-xs text-slate-500">{title}</span>
          </Link>
          <div className="flex items-center gap-2 lg:hidden">
            <Suspense fallback={null}>
              <InboxBell userId={user.id} href={home === "/admin" ? "/admin/notificari" : "/notificari"} />
            </Suspense>
            <ThemeToggle className="h-7 w-7 rounded-md border border-slate-300 bg-white" />
            <form action="/cont/iesire" method="post">
              <button className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold">Ieșire</button>
            </form>
          </div>
        </div>
        <div className="px-2 pb-2 lg:flex-1 lg:overflow-y-auto lg:pb-4">
          <PanelNav items={items} label={title} />
        </div>
        <div className="hidden border-t border-slate-200 px-4 py-4 text-sm lg:block">
          <p className="font-semibold">{user.name}</p>
          <p className="text-xs text-slate-500">{roleLabels[user.role]}</p>
          <div className="mt-3 flex items-center gap-3">
            <ThemeToggle className="h-8 w-8 rounded-md border border-slate-300 bg-white hover:bg-slate-100" />
            <form action="/cont/iesire" method="post">
              <button className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-100">Ieșire</button>
            </form>
            <a href="/" target="_blank" rel="noopener noreferrer" className="text-xs text-slate-500 underline hover:text-slate-800">
              Deschide website ↗
            </a>
          </div>
        </div>
      </aside>
      <main id="continut" className="min-w-0 flex-1 pb-10">
        <DemoPerspectiveBar user={user} />
        <Suspense fallback={null}><PanelCrumbs /></Suspense>
        {children}
      </main>
    </div>
  );
}
