# Economia v2 (lei/kg): inventar, reconciliere, plan de integrare

**Decizia fondatorului din 29.11.2026:** #62, comentariul 7260494623; specificația ChatGPT în #127, `ECONOMY-V2-SETTLEMENT.md`.

**Stare (29.11.2026, 20:42):** fondatorul a cerut *„Unește și mută. Curăță tot ce era vechi și înlocuiește peste tot,
inclusiv în text.”* Am făcut următoarele:
- politica procentuală (`economic-policy.ts`) e ștearsă, iar deciziile ei confirmate (lot, costuri eligibile, 21 de zile)
  au trecut în `economy-v2.ts`;
- ADR-001 e retras, iar locul lui îl ia ADR-002;
- documentele de arhitectură sunt rescrise pe lei/kg;
- prețul la client e fix pe sezon (Admin › Prețuri);
- lotul are tipul vară / iarnă.

Rămân de construit tabelele de decont și ecranele (§3). Istoricul comenzilor nu se rescrie.

## 1. Motorul v2 (ce face)

| Regula | În cod | Test |
|---|---|---|
| Tarif × kg livrate: companie 3 lei/kg, manager local 1 leu/kg | `TARIFFS_V2`, `settleDelivery` | exemplul fondatorului (399,6 kg → 1.198,80 / 399,60) |
| Rolurile cu tarif nestabilit (procesare, logistică) blochează decontul | `blockedBy` | fail closed |
| Cost real lei/kg = cost total / kg carcasă, pe categorie | `realCostPerKg` | 7,36 lei/kg furaj |
| 0 kg carcasă ⇒ cost nedistribuit | `undistributedBani` | ✓ |
| Rambursare 3–10 lei/kg, aleasă la start; întâi principal, apoi remunerație; oprire la stingere | `FundingPlan`, `applyDelivery`, `planCleared` | plafon, sold mic |
| Livrări parțiale; reîncercare idempotentă (după cheia livrării) | `applyDelivery` | soldul scade o singură dată |
| Rotunjire exactă: bani și grame întregi, BigInt, jumătate în sus | `amountFor` | valori mari |
| „Disponibil” ≠ profit; rezultatul abia la reconciliere, cu costurile finale | `reconcileLot` | ✓ |
| Vară / iarnă: evidențe separate; lotul mixt e refuzat până se definește | `Season` | ✓ |
| Corecțiile = livrări noi cu cheie proprie, nu rescriere | `applyDelivery` | — |

## 2. Inventarul formulelor vechi (procentuale) și ce devin

| Unde | Ce e azi | Ce devine |
|---|---|---|
| `src/lib/economic-policy.ts` | `FeeFormula = procent-profit \| tarif-kg`; `CURRENT_POLICY.feeFormula = null` (deschis), decont fail closed | onorariul companiei = tarif-kg 3 lei, prin `TARIFFS_V2`; politica veche rămâne pentru istoric (versiunea `2026-11-26.1`); `settleLot` se înlocuiește cu motorul v2 la integrare |
| `docs/architecture/adr/ADR-001-ONORARIU-PUII-MEI.md` | onorariu procent din profit | **înlocuit prospectiv** (de marcat „înlocuit de v2” la integrare) |
| `docs/architecture/ICA-LUPE-ACCES.md`, `docs/sugestii.md` | investitorul: 20% provizoriu din același fond | **înlocuit**: rambursare 3–10 lei/kg (principal + remunerație contractuală, regulă DESCHISĂ) |
| `docs/architecture/01-BUSINESS-ARCHITECTURE.md`, `docs/plan-platforma.md` | exemple cu procente | de actualizat la integrare |
| `src/lib/pricing.ts`, Admin › Prețuri | prețul **clientului** = preț piață × (1 + adaos %) | **nu e remunerație**; rămâne. ⚠️ De confirmat dacă prețul de vânzare pe kg din v2 (ex. 30 lei) vine tot de aici |
| Simulatorul (`simulateLot`) și `/cifre` | simulare cu formula dată explicit | trece pe v2 (tarife + plan de rambursare) |
| Contractele (`ContractDocument`) | fără formulă de onorariu | clauza v2: tarife lei/kg, rata de rambursare aleasă |

## 3. Integrarea în turn (când fondatorul aprobă)

- **Tabele noi, în compartimentele lor:**
  - `financiar.tariffs` (versionate);
  - `financiar.funding_plans` (rata aleasă, soldurile);
  - `productie.weighings` (kg carcasă la cântărire);
  - `logistica.deliveries` (kg livrate, cheie idempotentă);
  - `financiar.settlements` (liniile decontului, imuabile);
  - `financiar.lot_results` (reconcilierea).
- **Lotul:** câmpul `season` (`vara` / `iarna`), obligatoriu la loturile noi.
- **VAMA:** decontul îl vede zona financiară + adminul; gospodarul vede liniile lui; managerul vede doar tariful lui × kg (centrala, porturile „Bani”).
- **Teste:** cele de mai sus + E2E pe fluxul cântărire → livrare → decont → reconciliere.

## 4. Deschise (decizii)

1. Tarifele pentru procesare, logistică și alte roluri.
2. Regula remunerației investitorului (minimul contractual; cum crește cu durata).
3. Lotul mixt vară / iarnă.
4. Prețul de vânzare pe kg: din Admin › Prețuri (adaos %) sau tarif propriu v2.
5. Regula fiscală de rotunjire (acum: la ban, jumătate în sus).
6. Validarea juridică, fiscală și veterinară.
