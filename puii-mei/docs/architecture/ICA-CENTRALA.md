# ICA: centrala telefonică (review + plan de integrare)

Cererile din #62:
- 7256867560: catalogul de porturi, splitterele, reîmprospătarea pe ramură, compatibilitatea cu #119 și estimările;
- 7256949879: Admin › Setări › Acces ca o centrală telefonică manuală, întâi doar citire, cu un prototip pe date sintetice.

Stare: **pasul 1 e implementat în PR-ul de față.** Fără permisiuni noi, fără migrare, fără cost.

## 1. Modelul fondatorului, tradus

| Centrala | ICA | În cod |
|---|---|---|
| Gaura din panou | **port**: o proiecție tipizată (document, dată, tabel, analiză, înregistrare, câmp) | `PORTS` în `src/lib/ica/ports.ts` |
| Cablul cu mufă | **mufă**: port → tip de cont, cu lupă (🔍 / 🔍🔍 / 🔍🔍🔍) și sub-bife C / D / S / A | `Plug` |
| Splitterul | **mufă derivată** din trunchiul altui cont; nu poate depăși sursa | `splitFrom` + `splitterViolation` |
| Lacătul | **regulă fixă în cod**; nicio setare nu o deschide | `locks` + `lockViolation` |
| Panoul utilizatorului | **widgeturile** = porturile la care are mufă | `panelFor(socket)` |
| Master | adminul: mufă pe fiecare port, sub lacăte și audit | testat: `catalogProblems` |
| Firul care se aprinde la o schimbare | **reîmprospătare pe ramură**: o scriere pe o colecție atinge doar porturile ei | `portsAffectedBy(collection)` |

## 2. Review asupra propunerii ChatGPT

**De acord:**
- catalog de porturi tipizate, cu scope pe resursă și câmp;
- `sourceVersion` și invalidare pe ramură;
- binding **widget → port → acțiune**;
- splitter fără amplificare;
- verificare la fiecare traversare;
- revocare independentă;
- vizualizare / descărcare / scriere / aprobare / delegare separate;
- deny by default;
- preview înainte de publicare, cu audit, diff și rollback.

**Precizări:**
1. **Catalogul nu acordă drepturi.** Configurația din UI e o *restrângere* a politicii din cod, nu o sursă de autoritate.
   Serverul (`decide()`) rămâne autoritatea. Setarea publicată poate doar **scoate** mufe sau **coborî** lupa față de
   maximul din cod, niciodată urca peste el. Așa „configurația UI nu poate acorda drepturi incompatibile” e garantat
   prin construcție, nu doar prin validare.
2. **Granularitatea pe câmp e logică.** Lupa 🔍🔍 = o funcție de proiecție care maschează câmpurile personale (există:
   telefonul mascat la manageri). Nu materializăm câmp cu câmp.
3. **Reîmprospătarea pe ramură** folosește ce avem:
   - porturile calculate pe loc (azi aproape toate) sunt mereu proaspete, fără invalidare;
   - pentru porturile persistente (`read-models`), `sources` spune ce colecție le invalidează. Scrierea trece prin
     `store.atomic` + `afterCommit` (ca outbox-ul), iar recalculul e doar al porturilor atinse.
4. **„Delegare”** (a cincea sub-bifă) o adaug abia la AI / pasul 3 (apartenențe). Azi nimeni nu deleagă.
5. **Multi-rol:** mufele sunt pe *tip de cont*. La pasul 3 se evaluează pe fiecare relație (gospodar în A, investitor în
   B), fără combinare, cum a cerut fondatorul.

## 3. Ce face pasul 1 (PR-ul acesta)

- **Catalogul as-built:** 15 porturi pe 7 ramuri, 8 tipuri de cont. Fiecare mufă spune unde o aplică codul
  (`enforcedBy`).
- **Admin › Setări › Acces:**
  - harta as-built, doar citire: panou închis la culoare, găuri, mufe de alamă, sub-bife, ⑂ splitter, 🔒;
  - **prototipul**: atingi o gaură, bagi, schimbi sau scoți mufa. Lacătele și splitterele refuză pe loc, cu motivul.
    „Vezi ca…” arată widgeturile contului cu date sintetice, apoi lista modificărilor și „Revino la as-built”.
    **Nu se salvează nimic.**
- **Teste unitare** (`ports.test.ts`):
  - catalog fără probleme;
  - fiecare lacăt rezistă la orice lupă și orice sub-bife;
  - splitterul nu amplifică;
  - managerii nu au scriere nicăieri;
  - reîmprospătarea atinge doar ramura ei;
  - Master are mufă pe toate porturile.
- **E2E** (`centrala-acces.spec.ts`):
  - harta fără butoane;
  - lacătul refuză;
  - o mufă permisă devine widget;
  - „Revino” anulează, iar reîncărcarea arată harta neschimbată;
  - pagina e doar pentru admin.

## 4. Contracte propuse pentru pașii următori

```ts
// Versiunea publicată a centralei: un document versionat în aceeași bază (fără migrare).
type Binding = { port: PortId; socket: Socket; lens: Lens; caps: Capability[] }; // ≤ maximul din cod
type BoardVersion = { id: string; version: number; bindings: Binding[]; publishedBy: string; publishedAt: string; previous: number | null };

// Widgetul unui panou: ce port citește și ce acțiuni (comenzi de domeniu) arată.
type Widget = { id: string; port: PortId; actions: { cap: Capability; command: CommandId }[]; mobile: "compact" | "ascuns" | "complet" };

// Decizia la fiecare cerere: min(politica din cod, versiunea publicată), cu lacătele peste tot.
decide(corridor, action, resource) ∧ bound(board, port, socket, cap) ∧ ¬locked(port, socket, cap)
```

## 5. Teste de adăugat înainte de a publica mufe reale

- **Revocare:** mufa scoasă și publicată → refuz la cererea următoare. Proiecția persistentă rămâne, accesul nu.
- **Cross-tenant:** gospodar A → B, manager comuna X → Y, client A → B, curier tura 1 → 2; deja parțial (`idor`,
  `ingrijire`, `simulare-izolare`).
- **Câmpuri:** lupa 🔍🔍 nu scoate niciodată numele complet, telefonul sau adresa (snapshot pe proiecție).
- **Widgeturi:** fiecare widget de pe desktop și mobil apare doar cu mufă; acțiunile lui doar cu sub-bifa.
- **Acțiuni:** butonul ascuns nu e de ajuns. Comanda refuză și pe server fără sub-bifă (ca `overbooking.spec`).
- **Multi-rol:** după pasul 3.
- **Publicare:** preview = exact ce vede contul; rollback la versiunea anterioară; fiecare publicare e auditată.

## 6. Compatibilitate cu #119 și estimări

- **#119** (lupe v4, zona financiară, documentele, panourile persistente) e **sursa conținutului**. Catalogul de aici e
  forma lui executabilă, as-built. Diferențele (Q1–Q6, D2, rolul financiar) devin mufe noi doar după decizia
  fondatorului, panou cu panou.

| Pas | Ce | Estimare |
|---|---|---|
| 1 | harta as-built + prototip (acest PR) | făcut |
| 2 | `BoardVersion` (draft → preview → publicare, diff, rollback, audit), încă **fără efect** asupra accesului | 1–1,5 zile |
| 3 | Librarian citește versiunea publicată (doar restrângere), teste de revocare | 1 zi |
| 4 | Widget registry: panourile existente (gospodar, manager, client) desenate din mufe | 2–3 zile, incremental |
| 5 | Apartenențe (pasul 3 ICA), multi-rol, delegare AI | 2 zile |

Cost: 0 lei; un document în plus în baza existentă.
