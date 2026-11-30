# PUII MEI — D02 Economic Architecture

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

# PUII MEI — Referință economică v2.0 (actualizare în același document)
Data: 29.11.2026
Sursa: Pasari si costuri.docx, două serii de broileri din 2026; clarificare utilizator: greutățile sunt ale carcasei după sacrificare.

## Observații reale
- Seria 1: 120 broileri, 107 sacrificări planificate (36 la 65 zile, 36 la 73, 35 la 80); greutate carcasă 3,2–4,4 kg; 6 decese și 7 sacrificări premature (10,83% pierderi din producția planificată).
- Seria 2: 120 broileri; greutate carcasă 3,3–4,3 kg, predominant 3,7 kg; 65–80 zile; pierderi raportate 10%.
- Furaj: 8,5–9 kg/broiler până la ziua 65; faza 2 costă 2,80 lei/kg. Consum final și costul pe faze încă neconfirmate.
- Sezonul rece influențează consumul și pierderile; crescătorul raportează stabilitate relativă în ultimii patru ani.

## Parametri de referință ai simulatorului
| Parametru | Valoare | Statut |
|---|---:|---|
| Pui/cușcă | 40 | configurație de business |
| Cuști/gospodărie | 3 | configurație de business |
| Greutate carcasă | 3,7 kg | referință observată, nu medie măsurată |
| Pierderi | 10% | ipoteză de calcul; interval istoric 10–11% |
| Durată | 65–80 zile | observată |
| Furaj până la ziua 65 | 8,75 kg/pui | mijlocul intervalului observat |
| Preț furaj | 2,80 lei/kg | faza 2, proxy provizoriu pentru toate fazele |
| Preț vânzare | 30 lei/kg | ipoteză comercială |
| Companie | 3 lei/kg livrat | decizie v2 |
| Manager local | 1 leu/kg livrat | decizie v2 |
| Rambursare investiție | 3–10 lei/kg livrat | opțiune contractuală la start |
| Profit net țintă | 2.000 lei/cușcă | obiectiv, nu rezultat demonstrat |

## Simulare de referință (toate kg comercializabile sunt livrate)
| Indicator | Cușcă | Gospodărie |
|---|---:|---:|
| Pui comercializabili | 36 | 108 |
| Kg carcasă/livrate | 133,2 | 399,6 |
| Venit brut | 3996 | 11988 |
| Furaj estimat până la ziua 65 | 980 | 2940 |
| Companie (3 lei/kg) | 399,60 | 1198,80 |
| Manager local (1 leu/kg) | 133,20 | 399,60 |
| Disponibil înainte de alte costuri, fără rambursare | 2483,20 | 7449,60 |
| Disponibil după rambursare 3 lei/kg | 2083,60 | 6250,80 |
| Disponibil după rambursare 10 lei/kg | 1151,20 | 3453,60 |

Toate sumele sunt lei. Nu sunt profit net. Ținta de 6000 lei/gospodărie trebuie reevaluată după costuri complete; la rambursare 3 lei/kg mai rămân doar 250,80 lei peste țintă, înainte de celelalte costuri. La 10 lei/kg disponibilul este sub țintă. Rambursarea principalului este flux de finanțare, nu cheltuială operațională; remunerația investitorului se evidențiază separat.

## Reguli v2 — economie pe kilogram
- Înainte de producție: fiecare poziție din lanț are o estimare lei/kg, distinctă de tariful contractual.
- La cântărirea post-sacrificare: cost unitar real per categorie = cost total al categoriei / kg carcasă comercializabilă măsurată. Dacă kg = 0, costul rămâne nedistribuit, nu zero.
- La livrare: remunerație participant = tarif contractual × kg efectiv livrate și acceptate; reconciliere costuri ulterioare, livrări parțiale și corecții la închiderea lotului.
- Companie 3 lei/kg; manager local 1 leu/kg; procesare, logistică și alte poziții: tarife de stabilit, nu zero.
- La start gospodar alege 3–10 lei/kg pentru rambursare investiție. Durată mai lungă implică remunerație totală mai mare pentru investitor; durată mai scurtă implică remunerație mai mică, cu minim contractual. Nu se garantează randament sau siguranță. Soldul limitează ultima reținere; după stingere se oprește. Termenii și validarea juridică rămân deschise.
- Nu dublăm capitalul rambursat cu amortizarea în calculul profitului; raportăm separat profitul și fluxul de numerar.
- Exemplu: 1000 pui efectiv livrați × 3,7 kg = 3700 kg; manager 3700 lei; companie 11100 lei.

## Două categorii comerciale
| Tip | Sistem | Înregistrare zilnică | Costuri distincte |
|---|---|---|---|
| Pui de vară | acces în țarc exterior, cât permite clima | mutare zilnică pe iarbă nouă | infrastructură mobilă și întreținere |
| Pui de iarnă | creștere la interior | schimbare zilnică a așternutului | așternut și încălzire |

Încadrarea se bazează pe condițiile reale, nu exclusiv pe calendar. Preț, consum, costuri, randamente și scenarii separate; datele existente nu sunt diferențiate suficient pentru a fixa valori sezoniere. Regula de clasificare a loturilor mixte rămâne deschisă.

Costurile neconfirmate: pui de o zi, diferențe între fazele furajului, furaj după ziua 65, utilități, așternut, procesare, ambalare, transport, amortizare, taxe și impozite. Nu se declară profit realizat. Nu se aplică un randament de sacrificare suplimentar, deoarece greutatea de referință este deja a carcasei.

## Integrare ICA
Păstrați distinct datele reale pe lot și parametrii editabili ai simulatorului. Câmpuri: rasă, furnizor, sezon, număr inițial, decese, sacrificări premature, număr comercializabil, ziua sacrificării, greutate vie (opțional), greutate carcasă, furaje și costuri pe faze, venituri și cheltuieli efective. Înlocuiți valoarea implicită anterioară de 5 kg cu 3,7 kg carcasă în scenariul de referință, fără a rescrie istoricul.

## Checkpoint E01–E10 / E06 Rev.02 — 30.11.2026
Decizii fondator: toate tarifele participanților în lei/kg livrat, inclusiv compania, și prețul final sunt configurabile; referințele 3 companie, 1 manager, 3–10 principal sunt scenarii, nu tarife universale. Contractul versionat fixează condițiile aplicabile; simularea nu schimbă contracte existente. Costurile reale se normalizează la cântărirea carcasei; tarifele la kg efectiv livrate și acceptate. Compania are venit propriu din serviciul platformei, nu întreaga valoare vânzărilor rețelei; cheltuieli proprii AI/credite, domeniu, abonamente, cloud, mentenanță, securitate, administrație. Fără dublarea serviciilor plătite separat. Separă profit contabil, flux cash, principal, remunerare investitor, taxe și transfer net.
### E01–E05 economie unitară
Referință istorică: 120 introduși, 108 comercializabili, 399,6 kg carcasă, ciclu 70 zile orientativ. La 30 lei/kg: 11988 lei brut. Pui 600 (5/buc), furaj 2940 până în ziua 65, ambalaj+etichetă 93,64 (108 × 0,867), companie 1198,80, manager 399,60, logistică 799,20 (2/kg): subtotal 6031,24; cu principal 1198,80 (3/kg), disponibil 4757,96 înainte de alte costuri și taxe, NU profit. Necunoscute: furaj după 65 zile, apă, așternut, energie, veterinar, procesare, contabilitate, amortizare, remunerații suplimentare, fiscalitate. Țintă gospodar 2000 lei/unitate, 6000/gospodărie; calcul invers cu toate cheltuielile și taxe validate. Simulări separate vară/iarnă.
Scenarii editabile (companie/manager/logistică/principal lei/kg): economic 1,5/0,5/1,5/3; echilibrat 2/0,75/2/3; referință 3/1/2/3. Moduri simulator: preț fix, țintă netă fixă, remunerații fixe. Manager 399,60/ciclu/gospodărie la 1/kg; 10 gospodării 3996/ciclu; 30 gospodării 11988/ciclu brut. Logistică: închiriere 115/100/90/80/70 EUR/zi pentru 1/2–4/5–9/10–19/20–30 zile; curs ipotetic 5 RON/EUR; exemplu 575+150 combustibil+300 șofer+50 altele=1075 lei/zi; 400/600/1000 kg => 2,69/1,79/1,075 lei/kg, numai dacă sarcina și traseul permit. Limita 80 km rutieri rămâne. Toate prețurile de piață furnizate de utilizator sunt orientative, neverificate.
### E06 Rev.02 — decizie fondator, prioritară față de fluxul anterior
Marketplace de finanțare: manager local înregistrează, documentează și verifică gospodăria în teren; doar gospodăriile care îndeplinesc toate criteriile preinvestiționale și au deviz aprobat sunt listate cu suma REALĂ rămasă de finanțat, nu o sumă standard. Deviz minus aport propriu/infrastructură reutilizabilă/contribuții confirmate, fără dublare. Finanțare parțială/integrală, multiinvestitor, portofoliu multi-gospodărie. La 100% finanțare confirmată și reconciliată (nu promisiuni), delistare automată din oportunități, mutare în finanțate/implementare, sarcină manager local. După implementare și verificare finală/autorizare, activare precomenzi; finanțarea singură nu activează. Istoric permanent. Nu permite suprafinanțare: rezervări cu expirare, verificare atomică a soldului, idempotentă, reconciliere și excepții auditate; fără scripturi de plăți reale până la validare juridică și autorizare.
Date: household_id, deviz_version, target_amount, confirmed_amount, reserved_amount, available_amount, status, eligibility_review_id, contract_version, investor_id, allocation_amount, contribution_status, settlement_ref, principal_outstanding, benefit_terms, events. Stări: evaluare → eligibil/deviz aprobat → disponibil → parțial finanțat → finanțat → implementare → verificare → activat; suspendat/anulat și reconciliere tratate distinct. Nu publica adrese/dosare personale. Exemplu 10000 lei, alocări 5000/3000/2000, principal 5 lei/kg × 399,6 = 1998/ciclu distribuit 999/599,40/399,60 dacă termeni identici; plafon principal individual, ultima plată limitată la sold, rotunjire în bani și reconciliere. Beneficiu contractual distinct, durată lungă/scurtă cu beneficii diferențiate, fără garanții. La 3–10 lei/kg, 10000 lei principal se recuperează teoretic în 8,34–2,50 cicluri echivalente, nu termene garantate. Reinvestirea capitalului opțională, nu automată.
UI investitor: listă eligibile, sumă, finanțat, disponibil, progres, detalii deviz/risc, simulare contribuție, portofoliu, implementare, producție, principal și beneficiu, estimare rambursări, istoric, reinvestire. MASTER/Financiar/Gospodării/Manager local/Investitor/Contracte/Audit/VAMA/Website/Simulation Center/Growth Engine folosesc aceeași sursă ICA. Publicarea ofertelor, colectarea fondurilor, contractele și regimul juridic/fiscal rămân blocate până la validare profesională.
### E07–E08 capital și cash flow
CAPEX ipotetic 5000/10000/15000 per gospodărie doar pentru scenarii de scalare; deviz real individual prevalează. Capital de lucru parțial cunoscut 3633,64 lei, completarea costurilor obligatorie. Avansuri scenarii 20/30/40/50/60% din 11988: 2397,60/3596,40/4795,20/5994/7192,80; diferențe față de cost parțial -1236,04/-37,24/+1161,56/+2360,36/+3559,16. Propunere 12–15 lei/kg estimat, neaprobată ca tarif final. Avans distinct de venit recunoscut, aparține gospodăriei conform circuitului contractual validat; rezervă rambursări și întârzieri, calendar plăți/încasări; nu amesteca fondurile.
### E09–E10 break-even și scalare
Companie: F/(tarif net per kg minus cost variabil propriu/kg), dacă marja pozitivă. Exemplu F=3000/lună provizoriu, cost variabil zero doar ilustrativ: la 0,5/1/1,5/2/3 lei/kg prag 6000/3000/2000/1500/1000 kg. Praguri distincte gospodar, manager, logistică, investitor, asistent, companie; verde/galben/roșu cu text și necunoscut separat. MASTER Financial Balance Engine: recalculează fără a modifica contracte. Growth Engine: 1/3/5/10 ani, pesimist/bază/optimist, capacitate, cerere, tarife, costuri, capital, rotație și reinvestire; nu promisiuni. Convenție anuală unică 365/70 cicluri teoretice fără pauză: 2083,63 kg/gospodărie/an; 173,64 kg/lună medie anuală; 10/100/1000/10000 gospodării ≈ 20,84/208,36/2083,63/20836,29 tone/an și la 30 lei/kg ≈ 0,625/6,251/62,509/625,089 milioane lei/an vânzări rețea. Venit platformă = kg livrate × tarif. La 3 lei/kg și 1000 gospodării ≈ 520907 lei/lună brut; nu profit. Capital ipotetic 10000/gospodărie => 100000/1000000/10000000/100000000 lei pentru 10/100/1000/10000; în practică suma devizelor rămase, nu multiplicare fixă. Extindere 1→3→10→30→100→500→1000→10000 condiționată de cerere, conformitate, rentabilitate, logistică, finanțare și rezultate. 
### Acceptanță Claude
Reconciliere cu implementarea existentă și contractele ICA/VAMA; configurații versionate, numerar în bani/decimal exact, stări și evenimente de audit; teste sintetice pentru alocări parțiale, total 100%, încercare suprafinanțare, anulare, duplicat, contribuții concurente, plafon rambursare, kg zero, cost necunoscut, lipsă autorizare, activare numai după verificare, separare profit/cash/GMV, acces autorizat și izolare DEMO. Nu introduce centre de procesare; nu activa colectare fonduri, plăți, migrare/deploy sau lansare neaprobată. Actualizează aceleași module, fără pagini noi obligatorii. Stadiu: specificație/analiză, nu teste executate.


# PUII MEI — Catalog costuri de referință v2.0
29.11.2026. Complement la PUII_MEI_DATE_ECONOMICE_v1.md.
Sursa: transcrierile istorice ale capturilor comunicate la 28.11.2026, conversația Compară Hostinger Vercel. Prețuri istorice, nu oferte actuale verificate. RON. Variantele alternative nu se însumează automat. Transportul se adaugă numai dacă este aplicabil; unitatea/cantitatea se verifică înainte de simularea unei configurații.

## CAPEX — procesare
| Produs | Preț (lei) |
|---|---:|
| Con inox | 85,98–141,35 |
| Deplumator | 1590–2780 |
| Opăritor | 1149–2116 |
| Masă inox | 591 |
| Spălător | 1900–2511 |
| Aparat vidat | 1512–1615 |

Total recalculat pentru câte o unitate din fiecare: 6827,98–9754,35 lei, înainte de transport neprecizat. Investiție partajabilă între gospodării, amortizată pe durata utilizării.

## CAPEX — hrănire și adăpare
| Articol/variantă | Preț | Transport |
|---|---:|---:|
| Hrănitoare A | 59 | 24 |
| Hrănitoare B | 26 | 60 |
| Hrănitoare C | 168,30 | 25 |
| Hrănitoare D | 202,50 | 25 |
| Hrănitoare E | 66 | 20 |
| Hrănitoare F | 18,90 | 25 |
| Hrănitoare G | 21 | 21 |
| Adăpătoare A | 270 | 0 |
| Adăpătoare B | 156 | 21 |

Modelele și capacitățile exacte rămân de verificat.

## CAPEX — construcție și izolație
| Articol | Preț | Transport |
|---|---:|---:|
| OSB 3 6 mm Magconstruct | 48 | 60 |
| OSB Leroy Merlin | 53,89 | în magazin |
| OSB Egger 18 mm Ravago | 129,62 | 30 |
| Placaj eucalipt eMAG | 31,90 | 25 |
| Placă ciment Dedeman | 78,89 | 39 |
| Vată fibră ceramică Depo-online | 25,89 | 30 |
| Vată minerală Baudeman Dedeman | 99,96 | 30 |
| Folie reflectorizantă eMAG | 172,45 | 0 |
| Autoadezivă Dalap | 200,65 | 25 |
| Isover Domo eMAG | 109,99 | 49 |
| Fibră ceramică 25 mm FLAMA | 64 | 29 |
| VEVOR izolație | 563 | 0 |
| Rolă termică eMAG | 143,68 | 30 |
| Isover Domo AL Leroy Merlin | 236,88 | în magazin |
| Isover Uniroll Plus Dedeman | 175 | 40 |
| Isover cu folie Hornbach | 237 | 215 |

OSB: 15,36 lei/m² Magconstruct, 17,24 lei/m² Leroy (valori transcrise anterior). Cantitățile și adecvarea materialelor se verifică separat.

## CAPEX — încălzire și accesorii
| Articol | Preț | Transport |
|---|---:|---:|
| Lampă cu protecție | 59 | 25 |
| Lampă + bec 150 W | 162 | 21 |
| Bec infraroșu 150 W | 19,90 | 20 |
| Bec infraroșu 250 W | 31 | 20 |
| Bec ceramic 60 W | 49,25 | 30 |
| Placă de încălzire | 265 | 30 |
| Lampă + bec 250 W | 111 | 21 |
| Încălzitor colivie | 157,27 | 0 |
| Lampă încălzire protejată | 220,71 | 0 |
| Panou radiant A | 852,95 | 25 |
| Panou radiant B | 674 | 0 |
| Bruder pui | 491,99 | 20 |
| Căsuță încălzire ABS | 365,10 | 15 |
| Vas comercial inox | 430,50 | 15 |
| Lighean galvanizat 13 L | 161,98 | 0 |

## OPEX — consumabile și producție
- Pungi Hendi, 100 buc: 83,35 lei/set, circa 0,83 lei/buc.
- Pungi 30 × 40 cm, 70 microni: 100,65 lei; cantitate neconfirmată.
- Alte consumabile transcrise: 127,50; 70,55; 13 lei. Identitate/cantitate neconfirmată; excluse din calcul automat până la clarificare.
- Furaj broiler faza 2: 2,80 lei/kg; consum de referință 8,75 kg/pui introdus până la ziua 65; 24,50 lei/pui introdus ca proxy.
- Furaj ISA Brown: 2,10 lei/kg.
- Pui de o zi, apă, energie, așternut, furaj ulterior zilei 65, procesare, transport, manoperă, taxe: neconfirmate; păstrate ca poziții distincte, nu zero.

## Regulă pentru simulări ulterioare
Folosiți catalogul ca referință istorică până la modificare. Selectați una dintre variantele echivalente conform configurației; nu cumulați toate opțiunile. Includeți CAPEX separat și amortizarea pe serie în calculul profitului; păstrați OPEX, logistică, fiscalitate și comision separat. Actualizați prețurile prin versiuni, fără a rescrie simulările istorice. Nu considerați prețurile cu denumiri/unități incerte drept costuri ferme. Nu tratați bugetul nealocat ca profit net.

## Aplicare economică v2
Păstrați prețurile istorice de mai sus în unitatea de achiziție; la cântărirea carcaselor normalizați fiecare categorie la lei/kg comercializabil. Înainte de cântărire utilizați estimări. La livrare decontați 3 lei/kg companiei, 1 leu/kg managerului local și 3–10 lei/kg pentru rambursare conform contractului, până la stingerea soldului. Procesare, logistică și alte servicii: tarife lei/kg de stabilit. Distingeți CAPEX, amortizare, OPEX, principal rambursat și remunerație investitor. Cataloage/scenarii separate pentru pui de vară (țarc exterior mutat zilnic pe iarbă nouă când permite clima) și pui de iarnă (interior, așternut schimbat zilnic); costurile comune se alocă documentat fără dublare. Nu se presupun tarife sau consumuri sezoniere neconfirmate.

## Actualizare 30.11.2026 — repere comunicate de utilizator (nevalidate)
| Categorie | Interval | Referință simulare |
|---|---|---|
| Pui de o zi | 4–6 lei/buc | 5 |
| Așternut | 10–30 lei/balot sau 1–2,5 lei/kg | 1,75/kg |
| Electricitate | 1,19–1,75 lei/kWh | 1,47 |
| Veterinar privat | 70–250 lei/vizită | 150; tariful decontat 52 nu este preț comercial |
| Cântar comercial | 595–850 lei/buc | 722,5 |
| Etichete | 1,70–5 lei/100 buc | 3,35/100 |
| Contabilitate | 150–500 lei/lună | 325 |
| Dubă frigorifică SH | 3500–16000 EUR | fără valoare fixă |
| Motorină | 10,19–10,35 lei/l | 10,29 |
| Dubă frigorifică închiriere | 115/100/90/80/70 EUR/zi | 1/2–4/5–9/10–19/20–30 zile |
| Km suplimentar | ~0,20 EUR/km | verificare ofertă |
| Remorcă frigorifică staționară | 270–395 lei/zi | verificare ofertă |
Curs 5 lei/EUR strict ipotetic. Verificați TVA, kilometri, garanții, sarcină utilă, dotări, asigurări și oferte. Ambalaj Hendi 0,8335 + etichetă 0,0335 = 0,867 lei/buc; 108 = 93,636 lei. Nu transforma reperele în facturi reale. Tarifele companiei și tuturor participanților sunt editabile în simulare, nu fixe; contractele în vigoare rămân versionate. Devizul individual aprobat stabilește suma de finanțat a gospodăriei eligibile; scenariul 10000 lei nu este eligibilitate sau sumă standard. Finanțare parțială/integrală; la 100% confirmat trece în implementare, nu în producție până la verificarea finală.


## Checkpoint R/C — 30.11.2026
- Specificație transversală: [D18](../D18_Risk_Management_Continuity/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.
- Specificație transversală: [D19](../D19_Commercial_Architecture/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.
