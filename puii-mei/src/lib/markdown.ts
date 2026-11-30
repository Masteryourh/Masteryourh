/**
 * Randare Markdown minimală și SIGURĂ pentru Documentation Center (fără HTML din sursă): titluri, paragrafe, liste,
 * tabele, cod, citate, linkuri relative și **îngroșat** / `cod`. Întoarce blocuri tipizate; React le afișează escapat.
 */
export type Inline = { t: "text" | "b" | "code" | "link"; v: string; href?: string };
export type Block =
  | { k: "h"; level: number; id: string; text: Inline[] }
  | { k: "p"; text: Inline[] }
  | { k: "ul" | "ol"; items: Inline[][] }
  | { k: "table"; head: Inline[][]; rows: Inline[][][] }
  | { k: "pre"; code: string }
  | { k: "quote"; text: Inline[] };

export const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function inline(s: string): Inline[] {
  const out: Inline[] = [];
  const re = /(\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  for (const m of s.matchAll(re)) {
    if (m.index! > last) out.push({ t: "text", v: s.slice(last, m.index) });
    if (m[2]) out.push({ t: "b", v: m[2] });
    else if (m[3]) out.push({ t: "code", v: m[3] });
    else out.push({ t: "link", v: m[4], href: m[5] });
    last = m.index! + m[0].length;
  }
  if (last < s.length) out.push({ t: "text", v: s.slice(last) });
  return out;
}

export function parse(md: string): Block[] {
  const lines = md.replace(/\r/g, "").split("\n");
  const out: Block[] = [];
  let i = 0;
  const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim()));
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith("```")) {
      const buf: string[] = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) buf.push(lines[i]);
      out.push({ k: "pre", code: buf.join("\n") }); i++; continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(l);
    if (h) { out.push({ k: "h", level: h[1].length, id: slug(h[2]), text: inline(h[2]) }); i++; continue; }
    if (l.trim().startsWith("|") && lines[i + 1]?.trim().match(/^\|?\s*:?-{2,}/)) {
      const head = cells(l); const rows: Inline[][][] = [];
      for (i += 2; i < lines.length && lines[i].trim().startsWith("|"); i++) rows.push(cells(lines[i]));
      out.push({ k: "table", head, rows }); continue;
    }
    if (/^\s*[-*]\s+/.test(l) || /^\s*\d+[.)]\s+/.test(l)) {
      const ordered = /^\s*\d+[.)]\s+/.test(l); const items: Inline[][] = [];
      for (; i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || /^\s*\d+[.)]\s+/.test(lines[i]) || /^\s{2,}\S/.test(lines[i])); i++) {
        if (/^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+[.)])\s+/.test(lines[i]) && items.length) items[items.length - 1].push({ t: "text", v: ` ${lines[i].trim()}` });
        else items.push(inline(lines[i].replace(/^\s*([-*]|\d+[.)])\s+/, "")));
      }
      out.push({ k: ordered ? "ol" : "ul", items }); continue;
    }
    if (l.startsWith(">")) { out.push({ k: "quote", text: inline(l.replace(/^>\s?/, "")) }); i++; continue; }
    const buf: string[] = [l.trim()];
    for (i++; i < lines.length && lines[i].trim() && !/^(#|```|\||>|\s*[-*]\s|\s*\d+[.)]\s)/.test(lines[i]); i++) buf.push(lines[i].trim());
    out.push({ k: "p", text: inline(buf.join(" ")) });
  }
  return out;
}
