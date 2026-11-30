# PUII MEI — D07 Quality Audit

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## M11 Calitate și conformitate — aprobat anticipat
Inspector intern și medic veterinar autorizat cu drepturi distincte; desktop analiză, Mobile Remote verificări în teren. VAMA pe mandat/teritoriu.
- Q01 Home: inspecții, incidente, restricții, expirări, sarcini; filtre și deschide caz.
- Q02 Calendar inspecții: gospodărie, lot, verificator, termen, tip și status; programează și replanifică autorizat.
- Q03 Verificare în teren: checklist versionat, condiții vară/iarnă, documente, observații, dovezi, rezultat; salvează, trimite, confirmă numai în limita competenței.
- Q04 Registru conformitate: gospodărie/lot, standard, status, valabilitate, documente; consultă și verifică, fără declarații automate de conformitate.
- Q05 Incidente și remediere: severitate, responsabil, termen, dovezi, status; atribuie, solicită remediere/reverificare, escaladează.
- Q06 Restricții și trasabilitate: loturi și comenzi afectate, motiv, autoritate, istoric; aplică/ridică doar prin actor autorizat și dovezi, nu prin simpla încărcare a documentului.
- Q07 Documente: autorizări, inspecții, expirări, versiuni; încarcă, verifică, solicită completare, export autorizat.
- Q08 Rapoarte și setări: indicatori, comparații, notificări, jurnal, profil; AI semnalează abateri, deciziile profesionale rămân umane.


## MASTER — Audit General (decizie fondator 30.11.2026)
Suprafață transversală permanentă în bara MASTER, distinctă de cele 150 de pagini funcționale M01–M16. Un jurnal central de evenimente auditabile ICA, cu perspective specializate, nu copii ale aceluiași eveniment.
### Design și funcții
- Home audit: indicatori evenimente, aprobări, excepții, incidente, filtre perioadă, actor, rol, modul, entitate, categorie, acțiune, rezultat, severitate și ID corelație.
- Registru cronologic, panou detalii, comparație înainte/după unde este permis, legături către înregistrarea sursă și dovezi autorizate, cronologie corelată a ciclului/comenzii/lotului/decontării.
- Categorii: operațional, financiar/fiscal, veterinar, juridic, personal/utilizatori, agenți AI, VAMA, ICA și sistem. Export redactat conform permisiunii; accesul la audit și exportul sunt la rândul lor auditate.
- Eveniment: ID stabil, UTC și afișare locală, actor uman/agent/serviciu, rol efectiv, modul/pagină, entitate și domeniu, acțiune, rezultat, referință sursă, versiuni înainte/după dacă adecvate, justificare/aprobare, ID corelație și dovezi. Evenimentele sunt append-only prin flux autorizat; corecțiile sunt evenimente distincte, fără rescrierea istoricului.
- Nu înregistra secrete, parole, tokenuri, date bancare complete ori date personale excesive. Retenție și acces conform politicii validate; jurnal și dovezi separate, protejate, verificabile. MASTER nu ocolește restricțiile legale, mandatele sau autorizarea server-side.
### Perspective existente și conectare
A14/M11: controale gospodării, inspecții, rezultate veterinare, măsuri și reverificări; A20: audit tehnic și sistem; A07/M10: tranzacții, decontări, taxe și transferuri; M16: contracte/mandate; M12/A18: sarcini, propuneri, aprobări, execuție AI; A19/VAMA: acordări/revocări și versiuni; Interface Builder: modificări, validări, publicări și reveniri; celelalte module: evenimente relevante propriului domeniu. Public M01 nu expune jurnalul, doar agregări aprobate. V17 Sistem este catalogul de prize pentru audit, cu proiecții autorizate distincte după domeniu. Niciun drept de citire nu conferă drept de modificare a jurnalului.
### Acceptanță
Teste sintetice: corelarea evenimentelor de la onboarding până la livrare/decont; atribuire actor și rol; acces propriu vs altă gospodărie; evenimente corelate fără dublare; înainte/după redactat; export autorizat/refuzat; auditul accesului; integritate și retenție; fără date sensibile în jurnale. Claude verifică mecanismul as-built și reutilizează jurnalul existent dacă adecvat; nu introduce o a doua sursă de adevăr. Fără migrare/deploy neaprobată.



## Checkpoint R/C — 30.11.2026
- Specificație transversală: [D18](../D18_Risk_Management_Continuity/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.
