import { ENTITIES, SCHEMAS, allCols, type Col, type ColType, type TableSpec } from "./spec.ts";

/**
 * Generatorul SQL al turnului (pur, testat). Sursa backfill-ului e o relație `src(collection, id, data, created_at)`:
 * tabelul `documents` plus catalogul din cod. Nimic de aici nu scrie în `documents`.
 */
const SQL_TYPE: Record<ColType, string> = { text: "text", num: "numeric", bool: "boolean", date: "date", ts: "timestamptz" };
const TS_RE = "^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\\.[0-9]{3}Z$";
const DATE_RE = "^[0-9]{4}-[0-9]{2}-[0-9]{2}$";
const lit = (s: string) => `'${s.replace(/'/g, "''")}'`;
const ident = (s: string) => {
  if (!/^[a-z_][a-z0-9_]*(\.[a-z_][a-z0-9_]*)?$/.test(s)) throw new Error(`identificator invalid: ${s}`);
  return s;
};
const v = (k: string) => `src.data->${lit(k)}`;
const vt = (k: string) => `src.data->>${lit(k)}`;

/** Condiția ca valoarea cheii să intre în coloană (forma exactă a tipului). */
export function fits(c: Col) {
  switch (c.type) {
    case "text":
      return `jsonb_typeof(${v(c.key)}) = 'string'`;
    case "num":
      return `jsonb_typeof(${v(c.key)}) = 'number'`;
    case "bool":
      return `jsonb_typeof(${v(c.key)}) = 'boolean'`;
    case "date":
      return `(jsonb_typeof(${v(c.key)}) = 'string' AND ${vt(c.key)} ~ '${DATE_RE}' AND pg_input_is_valid(${vt(c.key)}, 'date'))`;
    case "ts":
      return `(jsonb_typeof(${v(c.key)}) = 'string' AND ${vt(c.key)} ~ '${TS_RE}' AND pg_input_is_valid(${vt(c.key)}, 'timestamptz'))`;
  }
}
const cast = (c: Col) => (c.type === "text" ? vt(c.key) : `(${vt(c.key)})::${SQL_TYPE[c.type]}`);

/** Coloana înapoi în JSON, exact cum o scria aplicația. */
export function toJson(c: Col, alias = "t") {
  const x = `${alias}.${ident(c.col)}`;
  if (c.type === "date") return `to_jsonb(to_char(${x}, 'YYYY-MM-DD'))`;
  if (c.type === "ts") return `to_jsonb(to_char(${x} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))`;
  return `to_jsonb(${x})`;
}

export function schemasDdl() {
  return SCHEMAS.map((s) => `CREATE SCHEMA IF NOT EXISTS ${ident(s)};`).join("\n");
}

export function entitiesDdl() {
  return `CREATE TABLE IF NOT EXISTS ${ENTITIES} (
  id text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('gospodarie', 'zona', 'companie', 'producator_local', 'investitor', 'comuna')),
  name text,
  temp_tag text,
  world text GENERATED ALWAYS AS (CASE WHEN temp_tag IS NULL THEN 'real' ELSE 'simulare' END) STORED,
  source text NOT NULL
);
CREATE TABLE IF NOT EXISTS identitate.entity_links (
  from_id text NOT NULL REFERENCES ${ENTITIES}(id),
  to_id text NOT NULL REFERENCES ${ENTITIES}(id),
  kind text NOT NULL,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_to timestamptz,
  PRIMARY KEY (from_id, to_id, kind, valid_from)
);`;
}

export function tableDdl(s: TableSpec) {
  const cols = allCols(s).map((c) => `  ${ident(c.col)} ${SQL_TYPE[c.type]}`);
  return `CREATE TABLE IF NOT EXISTS ${ident(s.table)} (
  id text PRIMARY KEY,
${cols.join(",\n")},
  world text GENERATED ALWAYS AS (CASE WHEN temp_tag IS NULL THEN 'real' ELSE 'simulare' END) STORED,
  extra jsonb NOT NULL,
  stored_at timestamptz NOT NULL,
  source text NOT NULL DEFAULT 'documents'
);`;
}

/**
 * INSERT tipizat dintr-o sursă `src(id, data, created_at, source)`: coloanele + `extra` (restul documentului).
 * `from`: clauza FROM (cu aliasul `src`); `onConflict`: „update” (backfill / modificare) sau „none” (adăugare).
 */
export function insertFromSql(s: TableSpec, from: string, onConflict: "update" | "none" | "nothing" = "update", returning = false) {
  const cols = allCols(s);
  const names = cols.map((c) => ident(c.col)).join(", ");
  const values = cols.map((c) => `CASE WHEN ${fits(c)} THEN ${cast(c)} END`).join(",\n    ");
  const moved = cols.map((c) => `CASE WHEN ${fits(c)} THEN ${lit(c.key)} END`).join(", ");
  const conflict =
    onConflict === "update"
      ? `ON CONFLICT (id) DO UPDATE SET ${cols.map((c) => `${ident(c.col)} = EXCLUDED.${ident(c.col)}`).join(", ")}, extra = EXCLUDED.extra, stored_at = EXCLUDED.stored_at, source = EXCLUDED.source`
      : onConflict === "nothing"
        ? "ON CONFLICT (id) DO NOTHING"
        : "";
  return `INSERT INTO ${ident(s.table)} AS t (id, ${names}, extra, stored_at, source)
  SELECT src.id,
    ${values},
    src.data - array_remove(ARRAY[${moved}]::text[], NULL),
    src.created_at, src.source
  FROM ${from}
  ${conflict}${returning ? ` RETURNING ${reconstructExpr(s)} AS data` : ""}`;
}

/**
 * Coloanele adăugate într-o versiune nouă a turnului pe un tabel existent. Valorile vechi ale cheii rămân în `extra`
 * (reconstrucția e aceeași); doar scrierile noi le pun în coloană.
 */
export function addColumnsDdl(s: TableSpec) {
  return allCols(s).map((c) => `ALTER TABLE ${ident(s.table)} ADD COLUMN IF NOT EXISTS ${ident(c.col)} ${SQL_TYPE[c.type]};`).join("\n");
}

/** Backfill-ul unei colecții din relația `srcRelation(collection, id, data, created_at, source)` (idempotent). */
export function backfillSql(s: TableSpec, srcRelation = "turn_src") {
  return insertFromSql(s, `${ident(srcRelation)} src WHERE src.collection = ${lit(s.collection)}`, "update") + ";";
}

/** Documentul reconstruit din rândul nou: trebuie să fie identic cu cel vechi. */
export function reconstructExpr(s: TableSpec, alias = "t") {
  const pairs = allCols(s).map((c) => `${lit(c.key)}, ${toJson(c, alias)}`);
  // jsonb_build_object acceptă max 100 de argumente; tabelele au sub 50.
  return `(${alias}.extra || jsonb_strip_nulls(jsonb_build_object(${pairs.join(", ")})))`;
}

/**
 * Verificarea de conservare: lipsă / diferit, față de sursa dată (implicit `documents`; la migrare, `turn_src`, care
 * conține și catalogul din cod). `noi` numără rândurile cu același `source`.
 */
export function verifySql(s: TableSpec, srcRelation = "documents", sourceTag = "documents") {
  const src = ident(srcRelation);
  return `SELECT
    (SELECT count(*) FROM ${src} WHERE collection = ${lit(s.collection)})::int AS vechi,
    (SELECT count(*) FROM ${ident(s.table)} t WHERE ${sourceTag === "*" ? "true" : `t.source = ${lit(sourceTag)}`})::int AS noi,
    (SELECT count(*) FROM ${src} d LEFT JOIN ${ident(s.table)} t ON t.id = d.id WHERE d.collection = ${lit(s.collection)} AND t.id IS NULL)::int AS lipsa,
    (SELECT count(*) FROM ${src} d JOIN ${ident(s.table)} t ON t.id = d.id WHERE d.collection = ${lit(s.collection)} AND d.data <> ${reconstructExpr(s)})::int AS diferite`;
}

/** Valorile care nu au încăput în coloana tipizată (au rămas în `extra`): calitatea datelor, pe coloană. */
export function deviationsSql(s: TableSpec) {
  const parts = s.cols.map((c) => `SELECT ${lit(c.col)} AS col, count(*)::int AS n FROM ${ident(s.table)} t WHERE t.extra ? ${lit(c.key)} AND jsonb_typeof(t.extra->${lit(c.key)}) <> 'null'`);
  return parts.length ? `SELECT * FROM (${parts.join(" UNION ALL ")}) x WHERE n > 0` : "SELECT NULL::text AS col, 0 AS n WHERE false";
}

export function constraintName(s: TableSpec, c: { col: string }, kind: "fk" | "uq") {
  return `${s.table.split(".")[1]}_${c.col}_${kind}`.slice(0, 60);
}

/** Cheile străine și unicitatea: adăugate după backfill, NOT VALID + VALIDATE (orfanii ies ca eroare raportată). */
export function constraintsSql(s: TableSpec) {
  const out: { name: string; sql: string; kind: "fk" | "uq"; col: string; ref?: string }[] = [];
  const fks = [...s.cols.filter((c) => c.ref), ...(s.idRef ? [{ key: "id", col: "id", type: "text" as const, ref: s.idRef }] : [])];
  for (const c of fks) {
    const name = constraintName(s, c, "fk");
    out.push({ name, kind: "fk", col: c.col, ref: c.ref, sql: `ALTER TABLE ${ident(s.table)} ADD CONSTRAINT ${name} FOREIGN KEY (${ident(c.col)}) REFERENCES ${ident(c.ref!)}(id) NOT VALID; ALTER TABLE ${ident(s.table)} VALIDATE CONSTRAINT ${name};` });
  }
  for (const c of s.cols.filter((c) => c.unique)) {
    const name = constraintName(s, c, "uq");
    out.push({ name, kind: "uq", col: c.col, sql: `CREATE UNIQUE INDEX ${name} ON ${ident(s.table)} (${ident(c.col)}) WHERE ${ident(c.col)} IS NOT NULL;` });
  }
  return out;
}

/** Orfanii unei chei străine (pentru raport când VALIDATE eșuează). */
export function orphansSql(s: TableSpec, col: string, ref: string) {
  return `SELECT count(*)::int AS n, (array_agg(DISTINCT t.${ident(col)}))[1:3] AS sample FROM ${ident(s.table)} t LEFT JOIN ${ident(ref)} p ON p.id = t.${ident(col)} WHERE t.${ident(col)} IS NOT NULL AND p.id IS NULL`;
}

/** Expresia text a unei chei (coloana tipizată sau, dacă valoarea n-a încăput, `extra`), pentru căutări. */
export function keyTextExpr(s: TableSpec, key: string, alias = "t") {
  const c = allCols(s).find((x) => x.key === key);
  if (!c) return `${alias}.extra->>${lit(key)}`;
  if (c.type === "text") return `coalesce(${alias}.${ident(c.col)}, ${alias}.extra->>${lit(key)})`;
  return null; // tipurile netext: vezi findBy
}

/** Indexul de căutare pe o cheie (expresia trebuie să fie identică cu cea din interogare). */
export function keyIndexDdl(s: TableSpec, key: string) {
  const c = allCols(s).find((x) => x.key === key);
  const name = `${s.table.split(".")[1]}_${snakeKey(key)}_idx`.slice(0, 60);
  if (!c) return `CREATE INDEX IF NOT EXISTS ${name} ON ${ident(s.table)} ((extra->>${lit(key)}))`;
  if (c.type === "text") return `CREATE INDEX IF NOT EXISTS ${name} ON ${ident(s.table)} ((coalesce(${ident(c.col)}, extra->>${lit(key)})))`;
  return `CREATE INDEX IF NOT EXISTS ${name} ON ${ident(s.table)} (${ident(c.col)})`;
}
const snakeKey = (k: string) => k.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`).replace(/[^a-z0-9_]/g, "");

/** Relația `src` pentru o scriere din aplicație (parametri: $1 id, $2 data). */
export const PARAM_SRC = `(SELECT $1::text AS id, $2::jsonb AS data, now() AS created_at, 'app'::text AS source) src`;

/** Relația `src` pentru o modificare: documentul curent reconstruit, contopit cu patch-ul $2 (ca `data || patch`). */
export function patchSrc(s: TableSpec) {
  return `(SELECT t.id, ${reconstructExpr(s)} || $2::jsonb AS data, t.stored_at AS created_at, t.source FROM ${ident(s.table)} t WHERE t.id = $1) src`;
}

/**
 * Interfața veche `documents` (collection, id, data, created_at) ca VEDERE peste turn, fără date proprii: pentru
 * testele E2E și scripturile de operare. Scrierile prin ea ajung, descompuse, în tabelele tipizate.
 */
export function compatViewSql(tables: readonly TableSpec[]) {
  const sel = tables
    .map((s) => `SELECT ${lit(s.collection)}::text AS collection, t.id, ${reconstructExpr(s)} AS data, t.stored_at AS created_at FROM ${ident(s.table)} t`)
    .join("\nUNION ALL ");
  const trigSrc = `(SELECT NEW.id AS id, NEW.data AS data, coalesce(NEW.created_at, now()) AS created_at, 'app'::text AS source) src`;
  const ins = tables.map((s) => `WHEN ${lit(s.collection)} THEN ${insertFromSql(s, trigSrc, "update")};`).join("\n      ");
  const del = tables.map((s) => `WHEN ${lit(s.collection)} THEN DELETE FROM ${ident(s.table)} WHERE id = OLD.id;`).join("\n      ");
  return `CREATE OR REPLACE VIEW public.documents AS
${sel};
CREATE OR REPLACE FUNCTION public.turn_documents_write() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  IF TG_OP IN ('DELETE', 'UPDATE') THEN
    IF TG_OP = 'DELETE' OR OLD.id <> NEW.id OR OLD.collection <> NEW.collection THEN
      CASE OLD.collection
      ${del}
      ELSE RAISE EXCEPTION 'colecție necunoscută în turn: %', OLD.collection;
      END CASE;
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  END IF;
  CASE NEW.collection
      ${ins}
  ELSE RAISE EXCEPTION 'colecție necunoscută în turn: %', NEW.collection;
  END CASE;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS turn_documents_write ON public.documents;
CREATE TRIGGER turn_documents_write INSTEAD OF INSERT OR UPDATE OR DELETE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.turn_documents_write();`;
}

/** Entitatea (coloana turnului) se creează odată cu gospodăria sau zona (cheia străină a profilului o cere). */
export function entityTriggersSql() {
  return `CREATE OR REPLACE FUNCTION identitate.turn_entity_for() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  INSERT INTO ${ENTITIES} (id, kind, name, temp_tag, source)
  VALUES (NEW.id, TG_ARGV[0], NEW.name, NEW.temp_tag, NEW.source)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS turn_entity ON productie.farm_profiles;
CREATE TRIGGER turn_entity BEFORE INSERT ON productie.farm_profiles FOR EACH ROW EXECUTE FUNCTION identitate.turn_entity_for('gospodarie');
DROP TRIGGER IF EXISTS turn_entity ON logistica.zones;
CREATE TRIGGER turn_entity BEFORE INSERT ON logistica.zones FOR EACH ROW EXECUTE FUNCTION identitate.turn_entity_for('zona');`;
}
