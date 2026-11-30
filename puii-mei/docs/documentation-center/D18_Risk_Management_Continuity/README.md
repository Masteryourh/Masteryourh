# D18 — Risk Management & Business Continuity
30.11.2026 | R01–R12 | Specificație conceptuală aprobată pentru consolidare; pragurile, delegările, asigurările și politicile financiare necesită validare. Nu dovedește implementare.

## R01 Registrul riscurilor
Categorii: producție, sanitar-veterinar, financiar, comercial, investițional, operațional, logistic, juridic, tehnologic, reputațional, furnizori și personal-cheie. Severitatea inițială este estimativă. MASTER Risk Management Center, integrat Audit General și Project Control: ID incident, entitate/lot, impact, comenzi/investiții afectate, responsabil, termen, măsuri, dovezi, status și istoric. Niveluri: normal verde, atenționare galben, ridicat portocaliu, critic roșu, date insuficiente gri; etichete text obligatorii. Izolare a fluxului afectat doar conform autorității competente; realocare comenzi numai dacă eligibilă, capacitate suficientă și condiții aplicabile. AI Risk Monitor semnalează și recomandă, nu decide profesional.

## R02 Rezerve financiare
FR01 gospodărie, FR02 comercial/rambursări, FR03 investițional, FR04 logistic, FR05 companie. Evidență per titular, destinație, sold disponibil/rezervat, contribuție, plafon, retragere, aprobare, dovadă și audit. Nu amesteca fonduri, nu constitui fond comun fără acorduri și validare juridică. Contribuții ipotetice 0,25/0,50/1 lei/kg: la 399,6 kg rezultă 99,90/199,80/399,60 lei; suspendare la plafon, reluare sub limita configurată. Rezervă companie din propriul tarif: exemplu 0,30 din 3 lei/kg, nu cost suplimentar obligatoriu. Rezervele investiționale nu garantează capital sau randament. Financial Reserve Control în Financiar; simulare și reconciliere, nu plăți automate.

## R03 Continuitate operațională
Înlocuitor autorizat gospodar, manager regional preia temporar atribuții locale, furnizor alternativ aprobat, curier realocat, deficit comercial evaluat, gospodărie suspendată cu flux afectat restricționat, indisponibilitate tehnică gestionată prin runbook. Delegare VAMA explicită: delegant, delegat, domeniu, operațiuni, început/expirare, motiv, aprobare, audit; revocare la expirare; nu transferă competențe profesionale sau drepturi financiare neautorizate. Incident → evaluare → responsabil → restricționare dacă necesar → continuitate → remediere/verificare → reluare autorizată → audit. Panou Business Continuity în Risk Center. SIM-R01–08: gospodar, manager, furnizor, transport, deficit, suspendare, sistem, delegare; exclusiv date sintetice.

## R04 Matrice responsabilități
| Activitate | Execută | Verifică/aprobă |
|---|---|---|
| Onboarding teren | Manager local | Administrator |
| Infrastructură/deviz | Manager local | Responsabil desemnat/financiar/admin |
| Listare investiție | Administrator | Financiar/juridic autorizat |
| Activare | Administrator | Responsabili operaționali și specialiști |
| Lot/jurnal | Manager local/gospodar | Capacitate aprobată/manager |
| Aprovizionare | Aprovizionare | Responsabil buget |
| Control veterinar | Medic veterinar | Competență profesională |
| Livrare | Curier | Client/manager |
| Calcul decont | Platformă | Financiar |
| Plăți fiscale | Financiar | Persoană autorizată |
| Tarife/extindere | Admin/manager regional | MASTER |
MASTER Decision Center: solicitant, context, justificare, impact, risc, recomandare AI, termen, aprobă/respinge/completări/delegare. Praguri bugetare configurabile; depășirile și schimbările contractuale necesită aprobări distincte. Integrare Procedure Builder, VAMA, Audit.

## R05 Autonomie
Nivel 0 manual; 1 colectare; 2 analiză/recomandare; 3 execuție după aprobare; 4 operațiuni de business preautorizate și limitate. Configurabil per agent/procedură/departament; fondatorul stabilește strategie, bugete, politici, extindere și excepții. Nu automatiza decizii sensibile neautorizate.

## R06 Protecție contractuală
Registru relații companie–gospodar, companie–manager, gospodar–investitor, gospodar–client, logistică, furnizori și specialiști. Părți, drepturi, obligații, versiune, termen, condiții financiare, încetare, dovezi. D06; formele și clauzele finale validate profesional.

## R07 Asigurări
Analiză oferte pentru echipamente, infrastructură, răspundere civilă, transport/marfă, producție, personal și infrastructură digitală. Registru poliță, titular, acoperire, excluderi, limite, expirare, evenimente. Nu presupune acoperire; costul confirmat se simulează și în lei/kg.

## R08 Control erori și fraudă
Semnalare defensivă a diferențelor achiziție/recepție, facturi duplicate, cântărire/livrare, documente lipsă, decontări duplicate, modificări neautorizate și reconciliere plăți. Alertă nu înseamnă vinovăție; verificare umană, dovezi, soluționare și audit. Integrare Financiar, Calitate, VAMA.

## R09 Continuitate tehnologică
Backup DB și documente; restaurare verificată izolat, monitorizare disponibilitate, versiuni, DEV/DEMO/producție distincte, revenire după actualizare, inventar dependențe și portabilitate. System Health: starea serviciilor, cost, incidente, versiune și ultima restaurare verificată. RPO/RTO și frecvențe de confirmat; fără migrare/deploy neaprobată.

## R10 Reputație
Satisfacție, reclamații restante, întârzieri, recurență, timp soluționare, transparență, respectarea angajamentelor. Comunicare verificată, soluții contractuale, publicare doar rezultate reale agregate și autorizate. Integrare Customer Care și Marketing.

## R11 Stress Test
Scenarii editabile ST01 furaje +20%, ST02 energie +50%, ST03 transport +30%, ST04 kg livrabile −20%, ST05 cerere −30%, ST06 anulări 20%, ST07 întârziere rambursări, ST08 suspendare gospodării, ST09 cost platformă ×2, ST10 indisponibilitate platformă, ST11 preț redus, ST12 combinat. Rezultate: profit și cash distinct, lichidități, rezerve, investitori, clienți, venituri proprii, capacitate continuitate. Nu sunt prognoze; lipsurile rămân vizibile, fără efecte reale.

## R12 Company Health Index
Ponderi propuse: financiar 25%, operațional 20%, calitate/conformitate 20%, comercial 15%, tehnologic 10%, satisfacție 10%. Configurabile și versionate; calcule bazate pe dovezi, indicatori lipsă marcați distinct. Blocajele critice și autorizările lipsă nu pot fi compensate de scor. MASTER perspectivă strategică.

## Acceptanță tehnică
Reutilizează ICA/VAMA, nu dubla sursele. Riscuri, delegări, aprobări, rezerve și incidente cu scope, versiune, status, dovezi; operațiuni autorizate server-side. Teste sintetice: expirare delegare, refuz drepturi neacordate, plafon rezervă, separare titulari, reconciliere, incident și reluare autorizată, lipsă date, scenarii stress și blocaje critice. Fără acțiuni financiare reale sau decizii veterinare automate. Suprafețe MASTER integrate, nu module software noi obligatorii. Actualizează D02–D04, D06–D14, D17 după implementare verificată.
