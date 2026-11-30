# PUII MEI — Documentation Center

Dosar de lucru v0.2, 30.11.2026. 19 dosare, manuale individuale, 24 machete. Specificația nu dovedește implementare.

- [D01 Business Architecture](D01_Business_Architecture/README.md)
- [D02 Economic Architecture](D02_Economic_Architecture/README.md)
- [D03 Operational Manual](D03_Operational_Manual/README.md)
- [D04 Administration Manual](D04_Administration_Manual/README.md)
- [D05 User Manuals](D05_User_Manuals/README.md)
- [D06 Legal Compliance](D06_Legal_Compliance/README.md)
- [D07 Quality Audit](D07_Quality_Audit/README.md)
- [D08 Software Architecture](D08_Software_Architecture/README.md)
- [D09 Database Documentation](D09_Database_Documentation/README.md)
- [D10 Technical Administration](D10_Technical_Administration/README.md)
- [D11 Maintenance Manual](D11_Maintenance_Manual/README.md)
- [D12 Security Permissions](D12_Security_Permissions/README.md)
- [D13 AI Agents](D13_AI_Agents/README.md)
- [D14 Testing Validation](D14_Testing_Validation/README.md)
- [D15 Design System](D15_Design_System/README.md)
- [D16 Growth Deployment](D16_Growth_Deployment/README.md)
- [D17 Changelog Decisions](D17_Changelog_Decisions/README.md)

Sursă: documentele master actualizate la checkpoint E01–E10, E06 Rev.02. În contradicții decizia ulterioară prevalează; nu se rescrie istoricul. Claude completează documentația as-built pe baza codului, nu inventează rute sau rezultate de test.

## As-built (generat din cod, verificat de teste)
- [D05 Roluri, adrese și Ajutor](D05_User_Manuals/AS_BUILT_Roluri_si_rute.md)
- [D08 Rute și pagini pe module](D08_Software_Architecture/AS_BUILT_Rute_si_pagini.md)
- [D09 Dicționarul bazei de date](D09_Database_Documentation/AS_BUILT_Dictionar_DB.md)
- [D10 Mediul DEMO: instalare, acces, reset](D10_Technical_Administration/MEDIU_DEMO.md)

Regula fondatorului (30.11.2026): **nicio modificare funcțională fără actualizarea documentației aferente.** Documentele AS-BUILT se regenerează cu `npm run docs:as-built`; testul `src/lib/docs/as-built.test.ts` pică dacă sunt învechite.

- [D18 Risk Management & Business Continuity](D18_Risk_Management_Continuity/README.md)
- [D19 Commercial Architecture & Marketing Strategy](D19_Commercial_Architecture/README.md)
