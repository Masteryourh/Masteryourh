# D05 — Roluri reale, adrese și Ajutor (as-built)

> Generat din cod (`npm run docs:as-built`). Nu se editează manual; un test verifică să fie la zi.

Aplicația are azi **un singur rol pe cont** (multi-rol = ICA pasul 3). Rolurile din machete fără rol real (asistent, financiar, inspector, medic veterinar, operator AI, customer care, marketing, juridic) se văd ca pagini MASTER, pe date demo.

| Rol | Profil | Acasă | Ajutor | Manual (D05) |
|---|---|---|---|---|
| admin | Administrator | `/admin (+ consola /master)` | `/master/docs` | M02_Administrator.md, MASTER.md |
| manager-zonal | Manager zonal | `/cont/manager` | `/cont/manager/ajutor` | M13_Manager_regional.md |
| manager-local | Manager local | `/cont/manager` | `/cont/manager/ajutor` | M03_Manager_local.md |
| gospodar | Gospodar | `/cont/gospodar` | `/cont/gospodar/ajutor` | M04_Gospodar.md |
| client | Client | `/cont/client, /comanda/<link>` | `/cont/client/ajutor` | M05_Client.md |
| curier (fără cont) | Curier | `/livrare/<token> (PIN pe tură)` | `/livrare/ajutor` | M06_Curier.md |
| investitor | Investitor | `/cont/investitor` | `/cont/investitor/ajutor` | M07_Investitor.md |
