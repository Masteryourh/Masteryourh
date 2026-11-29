# ADR-002: Economia PUII MEI în lei/kg

**Data:** 29.11.2026 · **Decizia:** fondatorul (#62, comentariul 7260494623; specificația #127) · **Înlocuiește:** ADR-001 (retras).

## Decizia

- **Unitatea universală e lei/kg.** Participanții primesc un tarif × kg efectiv livrate:
  - compania: 3 lei/kg;
  - managerul local: 1 leu/kg;
  - procesarea, logistica și alte roluri: tarife de stabilit.
- **Costurile reale** devin lei/kg la cântărirea după sacrificare: cost total / kg carcasă comercializabilă, pe categorie.
  La 0 kg, costul rămâne nedistribuit.
- **Investiția** (modernizarea spațiului și echipamentele):
  - gospodarul alege la start o rambursare de 3–10 lei/kg;
  - principalul și remunerația investitorului sunt solduri distincte, cu plafon la sold și oprire la stingere;
  - nu există randament garantat; durata mai mare înseamnă remunerație totală mai mare, cu un minim contractual.
- **Prețul la client** e fix pe sezon: prețul pieței la începutul sezonului + adaos. Exemple: piața la 25 ⇒ 25 + adaos;
  piața la 30 ⇒ 30 + adaos. Comenzile își păstrează prețul de la plasare.
- **Două produse**, cu evidențe și costuri separate:
  - pui de vară: țarc exterior, mutat zilnic pe iarbă nouă;
  - pui de iarnă: interior, așternut schimbat zilnic.

  Lotul mixt nu e definit încă.
- **„Disponibil” nu e profit.** Rezultatul lotului apare abia la reconciliere, cu costurile finale.
- **Rămân valabile** din deciziile din 26.11.2026: decontarea pe lot, cheltuieli eligibile doar ale lotului, fereastra de
  mortalitate de 21 de zile.

## Implementare

- `src/lib/economy-v2.ts`: tarife versionate, decontarea livrării, rambursarea, reconcilierea, sezonul lotului. Funcții
  pure, testate.
- Admin › Prețuri: prețul fix al sezonului.
- Lotul are câmpul `season` (vară / iarnă).

## Deschise

1. Tarifele pentru procesare și logistică.
2. Regula remunerației investitorului.
3. Lotul mixt.
4. Regula fiscală de rotunjire (acum: la ban, jumătate în sus).
5. Validarea juridică, fiscală și veterinară.
