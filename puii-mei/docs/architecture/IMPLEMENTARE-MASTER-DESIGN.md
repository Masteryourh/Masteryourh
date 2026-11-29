# Mandat de implementare — fondator, 29.11.2026
Specificație: [MASTER-ICA-VAMA-INTERFACES.md](MASTER-ICA-VAMA-INTERFACES.md). Machetele de referință aprobate ca direcție vizuală sunt în folderul design-references (11 fișiere). Nu sunt UI implementat și cifrele sunt demo.

## Identitate și corecții
PUII MEI — Administrator de gospodării. Nu cooperativă, nu simbol ®. O singură siglă finală și design system comun; siglele provizorii diferite din machete nu sunt aprobări de brand separat. MASTER sidebar 16 module, acces permanent VAMA și Interface Builder; navigare secundară per modul. Home arcuri colorate progres ciclu verde→roșu, nu ore până la livrare; simbol distinct alertă. Financiar tarife lei/kg, fără procente de comision; costuri necunoscute marcate. VAMA bife și cabluri demo nu acordă drepturi. Widgeturi tipizate compatibile cu proiecția. Toate imaginile sunt orientative, nu date sau hartă exactă. M09 este direcție propusă, restul utilizatorul a confirmat prin continuare. Nu inventa ecrane finale pentru M10–M16 și M01: aplică design system și specificația, prezintă prototipuri pentru review.

## Ordinea de execuție
1. Citește main curent, PR131, PR130, schema ICA as-built, documentația economică v2 și AGENTS/CLAUDE. Inventar rute/componente și gap matrix 150 pagini: existent, reutilizabil, lipsă, sursă/permisiune, test. Nu recrea module deja funcționale. 
2. Propune ADR pentru shell MASTER, navigare module și registrul componentelor, cu prototip date demo. Creează design tokens (culoare, spațiere, tipografie, accesibilitate), layout responsive, stări loading/empty/error, componente reutilizabile. MASTER și Admin distincte.
3. Construiește catalog VAMA și matrice integrală, mapată la ICA real. Identificatori stabili, proiecții tipizate, domeniu, operațiune, versionare și audit; implicit refuz, autorizare server-side, fără SQL arbitrar sau cod introdus în builder. Nu dubla datele.
4. Implementare etapizată: MASTER/A01, A07, A19, Interface Builder; apoi M03/M04 Mobile Remote, M05/M06, M07–M09, restul modulelor. Fiecare PR mic, cu capturi desktop/mobil, teste și criterii de acceptanță. Nu schimba inutil website public sau fluxurile existente. 
5. Interface Builder: registru widgeturi/acțiuni, grid, drag/drop, resize, proprietăți, previzualizare pe dispozitiv/rol, ciornă, validare, publicare autorizată, versionare/rollback. Configurația UI separată de drepturi, nu acordă granturi implicit.
6. E2E sintetic: onboarding manager → verificare/investiție → activare → comandă → lot → cântărire → livrare → decont lei/kg. Verifică că gospodăria neactivată nu primește comenzi și că istoricul este păstrat. Teste de regresie, acces pe rol și teritoriu, compatibilitate și rotație configurații, fără date reale. 
7. Raportează progres pe module/pagini, teste efectiv executate, capturi, blocaje, plan rollback. Nu declara implementat ce nu este verificat.

## Gărzi
Nu fuziona, publica, migra producția, modifica credențiale sau efectua cheltuieli fără mandat specific. Nu introduce centre de procesare: operațiuni în gospodărie în cadrul autorizat. Model economic: companie 3 lei/kg, manager local 1, rambursare 3–10, alte tarife deschise. Cost/kg calculat la cântărire, decontare/kg livrat; principal distinct de cost și remunerație. 
