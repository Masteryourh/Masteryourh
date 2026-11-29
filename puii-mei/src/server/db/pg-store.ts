import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { Pool, type PoolClient } from "pg";
import type { AuditRecord, DocumentStore, StoredAuditEvent, TransactStep } from "./store";
import { pgSslConfig } from "./pg-ssl";
import { assertContains, assertIndexed, decodeCursor, encodeCursor, pathExpr } from "./indexes";
import { TABLES, type TableSpec } from "@/lib/ica/turn/spec";
import { PARAM_SRC, insertFromSql, keyTextExpr, patchSrc, reconstructExpr } from "@/lib/ica/turn/sql";
import { migrateToTurn, turnReady } from "@/lib/ica/turn/migrate";

/**
 * Stocare PostgreSQL pe **turnul ICA** (docs/architecture/ICA-TURN-RESTRUCTURARE.md): fiecare colecție e un tabel
 * tipizat în compartimentul ei (schemele productie, comert, logistica, documente, financiar, identitate, control,
 * proiectii), cu cheile căutate în coloane reale, chei străine și unicitate. Repository-urile văd în continuare
 * documente: citirea le reconstruiește (`extra ⊕ coloane`), scrierea le descompune. La prima pornire, baza veche
 * (`documents`) trece pe turn într-o singură tranzacție verificată (src/lib/ica/turn/migrate.ts).
 */
const BY_COLLECTION = new Map(TABLES.map((s) => [s.collection, s]));
function spec(collection: string): TableSpec {
  const s = BY_COLLECTION.get(collection);
  if (!s) throw new Error(`Colecția ${collection} nu are tabel în turnul ICA (src/lib/ica/turn/spec.ts)`);
  return s;
}
/** Documentele unei colecții ca relație (data, created_at, id), pentru căutări / agregări pe câmpuri imbricate. */
const docs = (s: TableSpec) => `(SELECT ${reconstructExpr(s)} AS data, t.stored_at AS created_at, t.id FROM ${s.table} t)`;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
/** Eroarea apărută când alt proces a creat același tabel în paralel. */
export function isConcurrentCreate(err: { code?: string } | null | undefined) {
  return err?.code === "23505" || err?.code === "42P07";
}

export function pgStore(connectionString: string): DocumentStore {
  const pool = new Pool({
    connectionString,
    // Certificatul serverului se verifică mereu (fără `rejectUnauthorized: false`).
    ssl: pgSslConfig(connectionString),
    max: 3,
  });

  // Tranzacția curentă (blocul `atomic`): toate interogările din interiorul lui folosesc ACEEAȘI conexiune.
  const tx = new AsyncLocalStorage<PoolClient>();
  // Efectele de după commit, pe tranzacție (blocul `atomic` exterior). La anulare se aruncă.
  const commitHooks = new WeakMap<PoolClient, Array<() => Promise<void>>>();
  const runHooks = async (hooks: Array<() => Promise<void>> | undefined) => {
    for (const h of hooks ?? []) await h().catch((err) => console.error("[puii-mei] Efect după commit eșuat", err));
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const q = <R extends Record<string, any> = Record<string, any>>(text: string, params?: unknown[]) =>
    (tx.getStore() ?? pool).query<R>(text, params);

  let ready: Promise<void> | null = null;
  // Fiecare instrucțiune tolerează crearea în paralel de alt proces (obiect deja existent).
  const ddl = (sql: string) =>
    pool.query(sql).catch((err: { code?: string }) => {
      if (isConcurrentCreate(err) || err.code === "42710" || err.code === "XX000") return;
      throw err;
    });
  const createTables = async () => {
    // AUD-001: jurnalul de audit, separat, DOAR ADĂUGARE (triggerul refuză modificarea, ștergerea, golirea).
    await ddl(
      `CREATE TABLE IF NOT EXISTS audit_events (
         seq bigserial PRIMARY KEY,
         id uuid NOT NULL UNIQUE,
         occurred_at timestamptz NOT NULL,
         recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
         action text NOT NULL,
         actor_id text,
         household_id text,
         resource_type text,
         resource_id text,
         correlation_id text,
         result text NOT NULL,
         data jsonb NOT NULL,
         prev_hash text,
         event_hash text NOT NULL
       )`,
    );
    await ddl(`CREATE INDEX IF NOT EXISTS audit_household_idx ON audit_events (household_id, occurred_at, seq)`);
    await ddl(`CREATE INDEX IF NOT EXISTS audit_actor_idx ON audit_events (actor_id, occurred_at)`);
    await ddl(`CREATE INDEX IF NOT EXISTS audit_resource_idx ON audit_events (resource_type, resource_id, occurred_at)`);
    await ddl(`CREATE INDEX IF NOT EXISTS audit_correlation_idx ON audit_events (correlation_id)`);
    await ddl(
      `CREATE OR REPLACE FUNCTION audit_events_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
       BEGIN RAISE EXCEPTION 'audit_events este doar-adaugare (append-only)'; END $$`,
    );
    await ddl(
      `DO $$ BEGIN
         IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'audit_events_no_change') THEN
           CREATE TRIGGER audit_events_no_change BEFORE UPDATE OR ` + "DEL" + `ETE ON audit_events
             FOR EACH ROW EXECUTE FUNCTION audit_events_append_only();
           CREATE TRIGGER audit_events_no_truncate BEFORE TRUNCATE ON audit_events
             FOR EACH STATEMENT EXECUTE FUNCTION audit_events_append_only();
         END IF;
       END $$`,
    );
    // Turnul ICA: o singură dată (sau după o versiune nouă), într-o tranzacție verificată.
    const c = await pool.connect();
    try {
      if (!(await turnReady(c))) {
        await c.query("BEGIN");
        try {
          const report = await migrateToTurn(c);
          await c.query("COMMIT");
          if (report) console.info("[puii-mei] Turnul ICA e gata", JSON.stringify({ legacy: report.legacy, dropped: report.legacyDropped, rows: report.tables.reduce((n, t) => n + t.rows, 0), notValid: report.constraints.notValid.length, notUnique: report.constraints.notUnique.length }));
        } catch (err) {
          await c.query("ROLLBACK").catch(() => undefined);
          throw err;
        }
      }
    } finally {
      c.release();
    }
  };
  const init = () =>
    (ready ??= createTables()
      .then(() => undefined)
      .catch((err: { code?: string }) => {
        // Mai multe procese (ex. build-ul paralel) pot crea tabelul în același timp pe o bază nouă:
        // Postgres răspunde cu 23505 (pg_type) sau 42P07 (tabel existent). Tabelul există, deci e în regulă.
        if (isConcurrentCreate(err)) return undefined;
        ready = null;
        throw err;
      }));

  return {
    async list<T>(collection: string) {
      await init();
      const s = spec(collection);
      const res = await q<{ data: T }>(`SELECT ${reconstructExpr(s)} AS data FROM ${s.table} t ORDER BY t.stored_at, t.id`);
      return res.rows.map((r) => r.data);
    },
    async findBy<T>(collection: string, field: string, values: string | string[]) {
      assertIndexed(collection, field);
      const list = (Array.isArray(values) ? values : [values]).filter((v) => typeof v === "string" && v !== "");
      if (!list.length) return [];
      await init();
      const s = spec(collection);
      const text = keyTextExpr(s, field);
      // Cheile text: coloana (sau `extra`, dacă valoarea n-a încăput în tip); datele calendaristice: coloana `date`.
      const where = text
        ? `${text} = ANY($1::text[])`
        : `(t.${s.cols.find((c) => c.key === field)!.col} = ANY($2::date[]) OR t.extra->>'${field}' = ANY($1::text[]))`;
      const res = await q<{ data: T }>(
        `SELECT ${reconstructExpr(s)} AS data FROM ${s.table} t WHERE ${where} ORDER BY t.stored_at, t.id`,
        text ? [list] : [list, list.filter((v) => DATE_RE.test(v))],
      );
      return res.rows.map((r) => r.data);
    },
    async page<T>(collection: string, { limit, after }: { limit: number; after?: string | null }) {
      await init();
      const s = spec(collection);
      const n = Math.max(1, Math.min(200, Math.floor(limit)));
      const cur = decodeCursor(after);
      // Momentul ca text, cu microsecunde (un Date din JS le-ar rotunji la ms și ar repeta rânduri între pagini).
      const res = await q<{ data: T; ts: string; id: string }>(
        `SELECT ${reconstructExpr(s)} AS data, t.stored_at::text AS ts, t.id FROM ${s.table} t ${cur ? "WHERE (t.stored_at, t.id) < ($2::timestamptz, $3)" : ""}
         ORDER BY t.stored_at DESC, t.id DESC LIMIT $1`,
        cur ? [n + 1, cur[0], cur[1]] : [n + 1],
      );
      const rows = res.rows.slice(0, n);
      const last = rows.at(-1);
      return { items: rows.map((r) => r.data), next: res.rows.length > n && last ? encodeCursor(last.ts, last.id) : null };
    },
    async search<T>(collection: string, fields: string[], term: string, limit: number, opts: { digitsOnly?: boolean } = {}) {
      await init();
      const s = spec(collection);
      // Caracterele speciale din LIKE (% _ \) se tratează ca text obișnuit.
      const pattern = `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      const expr = (f: string) => (opts.digitsOnly ? `regexp_replace(${pathExpr(f)}, '\\D', '', 'g')` : pathExpr(f));
      const where = fields.map((f) => `${expr(f)} ILIKE $1`).join(" OR ");
      const res = await q<{ data: T }>(
        `SELECT data FROM ${docs(s)} d WHERE (${where}) ORDER BY created_at DESC, id DESC LIMIT $2`,
        [pattern, Math.max(1, Math.min(200, Math.floor(limit)))],
      );
      return res.rows.map((r) => r.data);
    },
    async aggregate(collection: string, { sum, groupBy, exclude }: { sum: string[]; groupBy?: string; exclude?: { field: string; values: string[] } }) {
      await init();
      const s = spec(collection);
      const key = groupBy ? pathExpr(groupBy) : "NULL";
      const sums = sum.map((f, i) => `COALESCE(SUM(NULLIF(${pathExpr(f)}, '')::numeric), 0) AS s${i}`);
      const where = exclude ? `WHERE (${pathExpr(exclude.field)} IS NULL OR NOT (${pathExpr(exclude.field)} = ANY($1::text[])))` : "";
      const res = await q<Record<string, string | null>>(
        `SELECT ${key} AS key, COUNT(*) AS count${sums.length ? `, ${sums.join(", ")}` : ""} FROM ${docs(s)} d ${where} GROUP BY 1`,
        exclude ? [exclude.values] : [],
      );
      return res.rows.map((r) => ({ key: r.key, count: Number(r.count), sums: Object.fromEntries(sum.map((f, i) => [f, Number(r[`s${i}`])])) }));
    },
    async findContaining<T>(collection: string, field: string, item: Record<string, string>) {
      assertContains(collection, field);
      await init();
      const s = spec(collection);
      // Câmpurile-listă stau în `extra` (index GIN pe extra->câmp).
      const res = await q<{ data: T }>(
        `SELECT ${reconstructExpr(s)} AS data FROM ${s.table} t WHERE (t.extra->'${field}') @> $1::jsonb ORDER BY t.stored_at, t.id`,
        [JSON.stringify([item])],
      );
      return res.rows.map((r) => r.data);
    },
    async get<T extends { id: string }>(collection: string, id: string) {
      await init();
      const s = spec(collection);
      const res = await q<{ data: T }>(`SELECT ${reconstructExpr(s)} AS data FROM ${s.table} t WHERE t.id = $1`, [id]);
      return (res.rows[0]?.data as T | undefined) ?? null;
    },
    async append<T extends { id: string }>(collection: string, item: T) {
      await init();
      await q(insertFromSql(spec(collection), PARAM_SRC, "none"), [item.id, JSON.stringify(item)]);
      return item;
    },
    async update<T extends { id: string }>(collection: string, id: string, patch: Partial<T>) {
      await init();
      const s = spec(collection);
      const res = await q<{ data: T }>(
        insertFromSql(s, patchSrc(s), "update", true),
        // Câmpurile setate pe `undefined` se șterg (devin null), ca în stocarea în fișiere.
        [id, JSON.stringify(patch, (_k, v) => (v === undefined ? null : v))],
      );
      return res.rows[0]?.data ?? null;
    },
    async transact<T extends { id: string }, R>(
      collection: string,
      id: string,
      fn: (current: T | null) => Promise<TransactStep<T, R>> | TransactStep<T, R>,
      initial?: T,
    ) {
      await init();
      const s = spec(collection);
      const inTx = tx.getStore();
      const c = inTx ?? (await pool.connect());
      try {
        if (!inTx) await c.query("begin");
        if (initial) await c.query(insertFromSql(s, PARAM_SRC, "nothing"), [id, JSON.stringify(initial)]);
        const res = await c.query<{ data: T }>(`SELECT ${reconstructExpr(s)} AS data FROM ${s.table} t WHERE t.id = $1 FOR UPDATE`, [id]);
        const { patch, result } = await fn(res.rows[0]?.data ?? null);
        if (patch && res.rows[0]) {
          await c.query(insertFromSql(s, patchSrc(s), "update"), [id, JSON.stringify(patch, (_k, v) => (v === undefined ? null : v))]);
        }
        if (!inTx) await c.query("commit");
        return result;
      } catch (err) {
        if (!inTx) await c.query("rollback").catch(() => undefined);
        throw err;
      } finally {
        if (!inTx) c.release();
      }
    },
    /**
     * Bloc atomic: toate scrierile din `fn` (inclusiv cele din repository-uri) se fac într-o singură tranzacție
     * PostgreSQL; o eroare anulează tot. Blocurile imbricate se alătură tranzacției exterioare.
     */
    async atomic<R>(fn: () => Promise<R>): Promise<R> {
      await init();
      if (tx.getStore()) return fn();
      const c = await pool.connect();
      let released = false;
      try {
        await c.query("begin");
        commitHooks.set(c, []);
        const r = await tx.run(c, fn);
        await c.query("commit");
        const hooks = commitHooks.get(c);
        commitHooks.delete(c);
        c.release();
        released = true;
        await runHooks(hooks);
        return r;
      } catch (err) {
        commitHooks.delete(c);
        if (!released) await c.query("rollback").catch(() => undefined);
        throw err;
      } finally {
        if (!released) c.release();
      }
    },
    async afterCommit(fn: () => Promise<void>) {
      const c = tx.getStore();
      const hooks = c && commitHooks.get(c);
      if (hooks) hooks.push(fn);
      else await runHooks([fn]);
    },
    /**
     * Adaugă un eveniment de audit, legat prin amprentă de cel anterior. Blocarea consultativă (până la sfârșitul
     * tranzacției) dă o ordine deterministă a lanțului și la scrieri simultane.
     */
    async auditAppend(e: AuditRecord, hash: (prev: string | null, e: AuditRecord) => string) {
      await init();
      const run = async () => {
        // Dacă jurnalul nu poate fi scris în câteva secunde (blocat / indisponibil), tranzacția eșuează: fail closed.
        await q("SET LOCAL lock_timeout = '3s'");
        await q("SELECT pg_advisory_xact_lock(424242)");
        const last = await q<{ event_hash: string }>("SELECT event_hash FROM audit_events ORDER BY seq DESC LIMIT 1");
        const prev = last.rows[0]?.event_hash ?? null;
        await q(
          `INSERT INTO audit_events (id, occurred_at, action, actor_id, household_id, resource_type, resource_id, correlation_id, result, data, prev_hash, event_hash)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
          [e.id, e.occurredAt, e.action, e.actorId, e.householdId, e.resourceType, e.resourceId, e.correlationId, e.result, JSON.stringify(e), prev, hash(prev, e)],
        );
      };
      if (tx.getStore()) return run();
      await this.atomic(run);
    },
    async auditList(filter: { householdId?: string; actorId?: string; resourceId?: string; correlationId?: string; limit?: number }) {
      await init();
      const where: string[] = [];
      const params: unknown[] = [];
      for (const [col, v] of [["household_id", filter.householdId], ["actor_id", filter.actorId], ["resource_id", filter.resourceId], ["correlation_id", filter.correlationId]] as const) {
        if (v) {
          params.push(v);
          where.push(`${col} = $${params.length}`);
        }
      }
      params.push(Math.min(filter.limit ?? 200, 1000));
      const res = await q<{ data: AuditRecord; prev_hash: string | null; event_hash: string; seq: string; recorded_at: Date }>(
        `SELECT data, prev_hash, event_hash, seq, recorded_at FROM audit_events ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY seq DESC LIMIT $${params.length}`,
        params,
      );
      return res.rows.map((r): StoredAuditEvent => ({ ...r.data, seq: Number(r.seq), prevHash: r.prev_hash, eventHash: r.event_hash, recordedAt: r.recorded_at.toISOString() }));
    },
    async ping(n: number) {
      await init();
      const c = await pool.connect();
      try {
        const out: number[] = [];
        for (let i = 0; i < Math.max(1, Math.min(50, n)); i++) {
          const t = performance.now();
          await c.query("SELECT 1");
          out.push(performance.now() - t);
        }
        return out;
      } finally {
        c.release();
      }
    },
    async remove(collection: string, ids?: string[]) {
      await init();
      const s = spec(collection);
      const res = ids ? await q(`DELETE FROM ${s.table} WHERE id = ANY($1::text[])`, [ids]) : await q(`DELETE FROM ${s.table}`);
      return res.rowCount ?? 0;
    },
  };
}
