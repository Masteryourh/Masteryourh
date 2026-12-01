/**
 * Registrul temelor pe roluri (palete temporare de review, handoff #62, 01.12.2026; MASTER = Amethyst și Admin =
 * Royal Sapphire, decizia fondatorului). O singură configurație: nuanțele se mapează pe tokenuri semantice
 * (`--pd-*` în panouri, `--m-*` în MASTER), aplicate din layout-ul rolului activ, în tema întunecată.
 * Culorile de stare (ok / atenție / eroare) NU vin din paletă: își păstrează semnificația în toate temele.
 * Grafica finală aprobată se pune tot aici, înainte de lansare (vezi docs/sugestii.md › La lansare).
 * Funcții pure, fără importuri: se testează contrastul (WCAG) pentru fiecare paletă.
 */

export type ThemeKey =
  | "client" | "gospodar" | "manager-local" | "manager-zonal" | "curier" | "admin" | "master"
  | "asistent" | "financiar" | "suport" | "investitor";

/** Șase nuanțe, de la cea mai închisă la cea mai deschisă. */
export type Palette = readonly [string, string, string, string, string, string];

export interface RoleTheme {
  /** Numele paletei (temporar, pentru review). */
  palette: string;
  /** Numele rolului afișat în antet. */
  role: string;
  hex: Palette;
}

export const ROLE_THEMES: Record<ThemeKey, RoleTheme> = {
  client: { palette: "Midnight Emerald", role: "Client", hex: ["#071D16", "#0E3B2E", "#174D38", "#2E7D5B", "#5EBE97", "#D6F7E8"] },
  gospodar: { palette: "Burnt Copper", role: "Gospodar", hex: ["#3B1F0E", "#6A2E14", "#A14E22", "#D2693C", "#E8A067", "#FCE9D8"] },
  "manager-local": { palette: "Teal Ocean", role: "Manager local", hex: ["#062C30", "#0B6B6E", "#0FA3A8", "#2ED4C7", "#82ECE4", "#D9FAF6"] },
  // Managerul zonal nu are paletă proprie în handoff: aceeași familie ca managerul local.
  "manager-zonal": { palette: "Teal Ocean", role: "Manager zonal", hex: ["#062C30", "#0B6B6E", "#0FA3A8", "#2ED4C7", "#82ECE4", "#D9FAF6"] },
  curier: { palette: "Cyber Lime", role: "Curier", hex: ["#0B1405", "#1F3D0D", "#4A7C0E", "#8FD728", "#C7F45B", "#EAFED6"] },
  admin: { palette: "Royal Sapphire", role: "Administrator", hex: ["#091747", "#0D2C8E", "#1746A2", "#3B82F6", "#7DB2FF", "#E6F0FF"] },
  master: { palette: "Amethyst", role: "MASTER", hex: ["#24103D", "#4B1E7A", "#7038A5", "#A56DE2", "#D6B6F5", "#F3E8FF"] },
  asistent: { palette: "Arctic Ice", role: "Reprezentant operațional", hex: ["#0B2A3D", "#104E6F", "#1E7EA0", "#4DB6D6", "#A9E4F7", "#E6F8FF"] },
  financiar: { palette: "Champagne Gold", role: "Financiar", hex: ["#2E1A05", "#5C3311", "#A66B2E", "#D1A450", "#F2D7A4", "#FFF5E1"] },
  suport: { palette: "Sunset Coral", role: "Suport", hex: ["#351016", "#A52E36", "#E25454", "#FF806A", "#FFB29D", "#FFE5DE"] },
  investitor: { palette: "Dusty Rose", role: "Investitor", hex: ["#381A27", "#6E2D40", "#98546D", "#C27C92", "#E7A9BA", "#F7E4E9"] },
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const rgba = (hex: string, a: number) => `rgba(${rgb(hex).join(", ")}, ${a})`;

/** Contrastul WCAG între două culori #RRGGBB. */
export function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = rgb(hex).map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Fundalul paginii: cea mai închisă nuanță, coborâtă spre negru ca textul să aibă contrast și pe paletele calde. */
export function pageBg(t: RoleTheme) {
  const [r, g, b] = rgb(t.hex[0]).map((v) => Math.round(v * 0.55));
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** Tokenurile semantice ale panourilor (tema întunecată). */
export function panelTokens(key: ThemeKey): Record<string, string> {
  const t = ROLE_THEMES[key];
  const [p0, p1, , p3, p4, p5] = t.hex;
  const bg = pageBg(t);
  return {
    "--pd-bg": bg,
    "--pd-bg-2": p0,
    "--pd-glow": rgba(p3, 0.14),
    "--pd-glass": rgba(p1, 0.55),
    "--pd-glass-strong": rgba(p1, 0.92),
    "--pd-glass-2": rgba(p3, 0.14),
    "--pd-line": rgba(p3, 0.32),
    "--pd-text": p5,
    "--pd-muted": p4,
    "--pd-gold": p4,
    "--pd-on-accent": bg,
    "--pd-green": p4,
    "--pd-focus": p4,
  };
}

/** Tokenurile consolei MASTER. Culorile hărții (gospodării, loturi, alerte) rămân semantice. */
export function masterTokens(key: ThemeKey = "master"): Record<string, string> {
  const t = ROLE_THEMES[key];
  const [p0, p1, , p3, p4, p5] = t.hex;
  const bg = pageBg(t);
  return {
    "--m-bg": bg,
    "--m-bg-2": p0,
    "--m-panel": rgba(p1, 0.55),
    "--m-panel-strong": rgba(p1, 0.9),
    "--m-border": rgba(p3, 0.34),
    "--m-border-strong": rgba(p3, 0.7),
    "--m-text": p5,
    "--m-muted": p4,
    "--m-accent": p4,
    "--m-accent-2": p3,
    "--m-glow": rgba(p3, 0.12),
  };
}

/** Tema rolului activ (contul autentificat sau perspectiva în care a intrat adminul). */
export function themeKeyForRole(role: string): ThemeKey {
  return (role in ROLE_THEMES ? role : "admin") as ThemeKey;
}


/**
 * Stilul inline al layout-ului: tokenurile ca `--rt-*`. Tema întunecată le preia în `--pd-*` (globals.css,
 * `[data-theme="dark"] .panou[data-role-theme]`); tema luminoasă rămâne neutră, deci lizibilă.
 */
export function roleThemeStyle(key: ThemeKey): Record<string, string> {
  return Object.fromEntries(Object.entries(panelTokens(key)).map(([k, v]) => [k.replace("--pd-", "--rt-"), v]));
}
