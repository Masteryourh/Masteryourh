import "server-only";
import { readdir, readFile } from "node:fs/promises";
import { join, normalize, sep } from "node:path";

/**
 * Documentation Center (D01–D17, #135): citește Markdown-ul din `docs/documentation-center` (inclus în build prin
 * outputFileTracingIncludes). Doar fișiere .md din dosar; căile cu „..” sau absolute sunt refuzate.
 */
const ROOT = join(process.cwd(), "docs", "documentation-center");

export function safePath(rel: string): string | null {
  const clean = normalize(rel).replace(/^([/\\])+/, "");
  if (!clean.endsWith(".md") || clean.split(sep).includes("..") || clean.includes("\0")) return null;
  return join(ROOT, clean);
}

export async function readDoc(rel: string): Promise<string | null> {
  const p = safePath(rel);
  if (!p) return null;
  try { return await readFile(p, "utf8"); } catch { return null; }
}

/** Arborele documentației: dosarele D01–D17 și fișierele lor. */
export async function docTree(): Promise<{ folder: string; files: string[] }[]> {
  try {
    const dirs = (await readdir(ROOT, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();
    return Promise.all(dirs.map(async (folder) => ({ folder, files: (await readdir(join(ROOT, folder))).filter((f) => f.endsWith(".md")).sort() })));
  } catch {
    return [];
  }
}

/** Manualul fiecărui profil (D05), după rolul real al contului. */
export const ROLE_MANUAL: Record<string, string> = {
  admin: "D05_User_Manuals/M02_Administrator.md",
  "manager-local": "D05_User_Manuals/M03_Manager_local.md",
  "manager-zonal": "D05_User_Manuals/M13_Manager_regional.md",
  gospodar: "D05_User_Manuals/M04_Gospodar.md",
  client: "D05_User_Manuals/M05_Client.md",
  curier: "D05_User_Manuals/M06_Curier.md",
  investitor: "D05_User_Manuals/M07_Investitor.md",
};
