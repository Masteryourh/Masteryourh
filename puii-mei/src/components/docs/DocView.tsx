import Link from "next/link";
import { Fragment } from "react";
import { parse, type Inline } from "@/lib/markdown";

/** Afișează Markdown-ul documentației (escapat de React). Linkurile relative .md rămân în spațiul curent (`base`). */
function join(dir: string, href: string) {
  const parts = [...(dir ? dir.split("/") : []), ...href.split("/")];
  const out: string[] = [];
  for (const p of parts) { if (p === "..") out.pop(); else if (p && p !== ".") out.push(p); }
  return out.join("/");
}

function I({ parts, base, dir }: { parts: Inline[]; base: string; dir: string }) {
  return (
    <>
      {parts.map((p, i) => {
        if (p.t === "b") return <strong key={i}>{p.v}</strong>;
        if (p.t === "code") return <code key={i} className="rounded bg-black/20 px-1 font-mono text-[0.9em]">{p.v}</code>;
        if (p.t === "link") {
          const h = p.href ?? "";
          if (/^https?:\/\//.test(h)) return <a key={i} href={h} target="_blank" rel="noopener noreferrer" className="underline">{p.v}</a>;
          if (h.endsWith(".md") && base) return <Link key={i} href={`${base}/${join(dir, h)}`} className="underline">{p.v}</Link>;
          return <span key={i}>{p.v}</span>;
        }
        return <Fragment key={i}>{p.v}</Fragment>;
      })}
    </>
  );
}

export function DocView({ md, base = "", dir = "" }: { md: string; base?: string; dir?: string }) {
  const blocks = parse(md);
  return (
    <article className="space-y-3 text-sm leading-relaxed" data-doc>
      {blocks.map((b, i) => {
        switch (b.k) {
          case "h": {
            const cls = b.level === 1 ? "text-2xl font-bold" : b.level === 2 ? "mt-4 text-xl font-semibold" : "mt-3 text-base font-semibold";
            const T = `h${Math.min(6, b.level)}` as "h1";
            return <T key={i} id={b.id} className={`${cls} scroll-mt-20`}><I parts={b.text} base={base} dir={dir} /></T>;
          }
          case "p": return <p key={i}><I parts={b.text} base={base} dir={dir} /></p>;
          case "ul": return <ul key={i} className="list-disc space-y-1 pl-5">{b.items.map((it, j) => <li key={j}><I parts={it} base={base} dir={dir} /></li>)}</ul>;
          case "ol": return <ol key={i} className="list-decimal space-y-1 pl-5">{b.items.map((it, j) => <li key={j}><I parts={it} base={base} dir={dir} /></li>)}</ol>;
          case "table": return (
            <div key={i} className="overflow-x-auto"><table className="w-full text-left text-sm">
              <thead><tr>{b.head.map((c, j) => <th key={j} className="border-b border-white/20 py-1 pr-3 font-semibold"><I parts={c} base={base} dir={dir} /></th>)}</tr></thead>
              <tbody>{b.rows.map((r, j) => <tr key={j} className="border-b border-white/10">{r.map((c, k) => <td key={k} className="py-1 pr-3 align-top"><I parts={c} base={base} dir={dir} /></td>)}</tr>)}</tbody>
            </table></div>
          );
          case "pre": return <pre key={i} className="overflow-x-auto rounded-lg bg-black/30 p-3 font-mono text-xs">{b.code}</pre>;
          case "quote": return <blockquote key={i} className="border-l-4 border-cyan-400/60 pl-3 opacity-90"><I parts={b.text} base={base} dir={dir} /></blockquote>;
        }
      })}
    </article>
  );
}
