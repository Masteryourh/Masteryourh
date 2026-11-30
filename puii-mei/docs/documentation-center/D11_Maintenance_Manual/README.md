# PUII MEI — D11 Maintenance Manual

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## Runbook mentenanță
Zilnic: verifică disponibilitatea, alertele, erorile, sarcinile restante. Săptămânal: revizuiește utilizarea, incidentele și dependențele. Lunar: costuri, accesuri, actualizări și registrul schimbărilor.

## Backup și restaurare
Definește RPO/RTO după nevoile businessului, inventariază DB și documente, backup protejat, testează restaurarea numai izolat; raportează integritatea și durata. Nu șterge ori suprascrie producția.

## Incident
Înregistrează impact și responsabil, limitează fluxul afectat prin măsuri aprobate, escaladează, restaurează controlat după validare, comunică și documentează cauza. Procedurile și frecvențele reale trebuie confirmate; nu sunt dovadă de backup efectuat.

## Checkpoint R/C — 30.11.2026
- Specificație transversală: [D18](../D18_Risk_Management_Continuity/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.
