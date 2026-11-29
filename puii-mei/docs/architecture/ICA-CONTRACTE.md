# ICA: contractele Information Core / Corridor / Librarian

Mandat #62 (7244222987). Contractele urmează ADR-ICA-001, aprobat conceptual de fondator pe 28.11.2026. ChatGPT îl
consolidează. Documentul nu schimbă comportamentul aplicației.

| Strat | Ce este | Unde | Invariante |
|---|---|---|---|
| **Information Core** | registrele canonice (comenzi, loturi, jurnal, documente, confirmări de îngrijire) | `documents` (JSONB) prin `src/server/repositories/*` | **ICA-R1:** o singură copie, fără copii per utilizator; simularea și datele reale nu se amestecă (`World`) |
| **Corridor** | contextul actorului + catalogul tipizat de interogări și comenzi | `src/lib/ica/contracts.ts` (`Corridor`, `QueryId`, `CommandId`), `src/server/corridor.ts` (`corridorFor(user)`) | **ICA-R2:** construit din IAM la fiecare cerere, nestocat, necitit din setări editabile |
| **Librarian** | punctul unic de politică: `decide(corridor, action, resource)` | `src/lib/ica/librarian.ts` | pur, fără citiri; refuzul are motiv (`rol`, `scope`, `lume`, `resursa`) |

## Echivalența cu as-built (teste)

`src/lib/ica/librarian.test.ts`, 7 teste:
- **gospodarul:** aceeași decizie ca `canManageFarm` (`delivery.ts:34–36`);
- **managerul:** doar citire, în comunele lui, fără date personale complete (ca `farmsInScope` și telefonul mascat);
- **clientul:** doar comenzile proprii (`customerUserId`);
- **lumea:** simulare ↔ real refuzat (#103, #105);
- **investitorul:** refuzat aici, pentru că deciziile lui rămân în `canViewDocument` până la pasul 3 (apartenențe).

## Următorul pas (2, din CLAUDE-ICA-PAS0-5.md)

Gărzile existente se mută pe rând în `decide`, fiecare cu testul de echivalență:
1. `canManageFarm`;
2. `farmsInScope`;
3. paginile clientului;
4. `canViewDocument`.

Fiecare mutare trebuie să păstreze comportamentul, verificat de testele E2E existente (`idor`, `roluri-noi`,
`simulare-izolare`, `ingrijire`). Paginile Admin primesc gardă proprie (P2 din #104).

## Stadiu pasul 2 (29.11.2026)

| Regulă | Stare | Unde | Echivalență |
|---|---|---|---|
| `canManageFarm` (gospodar → gospodăria lui; admin) | ✅ prin `decide()` | `src/server/delivery.ts` → `canManageFarmVia` | `src/lib/ica/corridor.test.ts`, toate combinațiile rol × gospodărie × comune × lume |
| `farmsInScope` (comunele managerului + lumea) | ✅ prin `decide()` | `src/server/territory.ts` → `farmsVisibleTo` | același test, comparat cu varianta as-built de după #105 |
| Gardă proprie în paginile Admin | ✅ | toate paginile; test static `garzi-admin.test.ts` | – |
| Paginile clientului (`customerUserId`) | de mutat | `cont/client` | – |
| `canViewDocument` (investitor, manager) | de mutat la pasul 3 (apartenențe) | `documents-access.ts` | – |

`corridorFor` e acum pur (`src/lib/ica/corridor.ts`); `src/server/corridor.ts` doar îl reexportă.
