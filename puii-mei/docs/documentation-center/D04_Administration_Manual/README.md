# PUII MEI — D04 Administration Manual

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## Administrare
MASTER controlează rețeaua și setările autorizate, admin gestionează operațiunile. Revizuire zilnică alerte și sarcini, săptămânal capacitate și cerere, lunar reconciliere și decizii. Schimbările de tarife sunt prospective și versionate. În incident, suspendă numai fluxul afectat conform mandatului, documentează și escaladează.

## M02 — Index pagini admin (propunere de lucru)
A01 Home; A02 Producție; A03 Gospodării; A04 Loturi; A05 Comenzi; A06 Clienți; A07 Financiar; A08 Investiții; A09 Aprovizionare; A10 Procesare (în gospodărie); A11 Logistică; A12 Manageri; A13 Resurse umane; A14 Calitate; A15 Documente; A16 Analiză; A17 Simulator; A18 Agenți AI; A19 VAMA; A20 Setări și diagnostic.

## M13 Manager regional — aprobat anticipat
Desktop hartă regională și analiză, mobil execuție; VAMA numai regiunea atribuită și managerii din subordine.
- R01 Home: hartă, gospodării, loturi, kg, manageri, alerte și sarcini; filtre și detalii.
- R02 Manageri locali: teritorii, gospodării, activitate, kg livrate, calitate și remunerații autorizate; coordonează, atribuie sarcini, propune reasignări.
- R03 Gospodării și extindere: onboarding, capacitate, investiții, cerere locală; compară, propune extindere, urmărește aprobări, fără activare unilaterală.
- R04 Producție și comercial: calendar regional, loturi, tip vară/iarnă, kg estimați/rezervați/livrați, deficit; coordonează și escaladează.
- R05 Aprovizionare și logistică: necesar, termene, distribuție și livrări regionale; coordonează resurse, propune replanificări.
- R06 Calitate și incidente: verificări, restricții, măsuri, escaladări; consultă și coordonează remedierea, fără decizii veterinare.
- R07 Sarcini și echipă: inbox, responsabil, termen, status, dovezi; atribuie, verifică, escaladează.
- R08 Financiar și remunerație: kg eligibile, tarif regional neconfirmat, sume proprii, indicatori regionali autorizați; consultă, solicită reconciliere.
- R09 Rapoarte și setări: comparații manageri/localități, export, preseturi, notificări, interogare VAMA mobilă la cerere.


## MASTER — consola fondatorului, deasupra M01–M16 (decizie confirmată)
Master este suprafața de control transversală, nu un duplicat al modulului Administrator M02. Bara laterală principală enumeră toate cele 16 module M01–M16, în ordine, cu M02 Administrator ca Central Command operațional. Selectarea unui modul schimbă suprafața de lucru și afișează navigarea secundară cu paginile aprobate ale modulului; Master poate consulta fiecare dintre cele 150 de pagini din aceeași sesiune, fără ieșire spre website sau schimbarea identității. M01 deschide administrarea/previzualizarea website-ului, nu o sesiune client anonimă. Home implicit propus: A01 Operational Map. Master are acces transversal la toate domeniile prin autorizare explicită VAMA, inclusiv configurarea conexiunilor, însă nu vede secrete brute și nu ocolește validările, mandatele, aprobările obligatorii, auditul sau separarea mediilor. Previzualizarea rolurilor este marcată distinct, fără impersonare implicită sau executare în numele altui utilizator. Navigare: meniu Master → modul → pagină; revenire la Master și breadcrumbs permanente. Fiecare modul păstrează designul propriu. Master este un shell de navigare și control, nu o pagină în plus pentru fiecare modul; totalul rămâne 150 pagini funcționale.


## Checkpoint R/C — 30.11.2026
- Specificație transversală: [D18](../D18_Risk_Management_Continuity/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.
