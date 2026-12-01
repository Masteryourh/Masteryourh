# PUII MEI — D15 Design System

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## Design
Sistem vizual original PUII MEI, dark blue glass pentru MASTER, design adaptat rolului, mobil pentru teren, PC pentru analiză. Stări clare: demo, real, încărcare, gol, eroare, restricție. Culorile nu sunt singurul indicator.

## MASTER pe telefon (01.12.2026)
- Pe ecrane sub 768 px pagina se afișează direct, fără ramă de telefon și fără comutatorul PC / Telefon (rama rămâne doar
  ca previzualizare pe PC).
- Antet de un rând: „☰” (foaie de jos cu modulele, instrumentele și legenda stadiilor), modulul și pagina curentă,
  „Machetă”. Paginile modulului: un rând de pastile derulat lateral; pagina activă e plină (accent) și adusă în centru.
- Bara de jos a aplicației: fixă, cu marginea sigură a telefonului; butoane ≥ 44 px; tabul activ plin.
- Sarcini: carduri cu bară de progres; pașii sunt rânduri atingibile (≥ 44 px) cu bifă rotundă; butonul spune ce lipsește
  („Bifează pașii (1 din 3)”) și devine verde plin („✓ Marchează ca făcut”) când se poate apăsa.
- Harta A01: rămâne pe România (zoom minim 6, limite), etichetele de zile ale arcelor apar pe telefon doar de la zoom 8;
  straturile pornite au bifă, cele oprite sunt estompate cu contur punctat.

## Teme pe roluri — palete temporare de review (01.12.2026)
- Registru unic: `src/lib/themes/role-themes.ts` (handoff #62; MASTER = Amethyst, Admin = Royal Sapphire — decizia
  fondatorului). Nuanțele (6 pe paletă) se mapează pe tokenuri semantice: fundal, sticlă (carduri), linie, text, text
  secundar, accent, text pe accent, focus. Panourile: `--pd-*` (prin `--rt-*` pe `.panou[data-role-theme]`, doar în
  tema întunecată; tema luminoasă rămâne neutră). MASTER: `--m-*` pe `.master`.
- Aplicare din layout-ul rolului activ (`PanelShell`, `ClientShell`, `MasterShell`); numele rolului apare în antet
  (`data-role-chip`). Perspectiva DEMO a adminului ia tema rolului în care a intrat.
- Culorile de stare (verde / galben / roșu) nu vin din paletă: își păstrează semnificația.
- Contrast verificat automat (`role-themes.test.ts`): text ≥ 7:1, text secundar ≥ 4,5:1 pe pagină și pe carduri,
  text pe accent ≥ 4,5:1, focus ≥ 3:1.
- Paletele pentru Curier, Reprezentant operațional, Financiar, Suport sunt în registru; aceste roluri nu au încă un
  panou propriu (curierul intră pe cod de tură în paginile site-ului), așa că se aplică atunci când apar.
- Grafica finală aprobată înlocuiește paletele din același registru, înainte de lansare.

## Referințe vizuale
- 01-master-home.jpg
- 02-financiar.jpg
- 03-vama.jpg
- 04-interface-builder.jpg
- 05-manager-local.jpg
- 06-gospodar.jpg
- 07-client.jpg
- 08-curier.jpg
- 09-investitor.jpg
- 10-asistent.jpg
- 11-aprovizionare.jpg
- 12-contabilitate.jpg
- 13-calitate.jpg
- 14-agenti-ai.jpg
- 15-manager-regional.jpg
- 16-customer-care.jpg
- 17-marketing.jpg
- 18-juridic.jpg
- 19-website.jpg
- 20-controale.jpg
- 21-impact-public.jpg
- 22-master-audit.jpg
- 23-simulation-center.jpg
- 24-project-control.jpg

Machetele sunt orientative; capturile reale și verificarea accesibilității se adaugă după teste. Referințe păstrate în dosarul assets.
