import type { Operation } from "./sockets";

/**
 * VAMA: cele 150 de pagini ale modulelor M01–M16 (increment 153) și matricea lor de conectare (mufe).
 *
 * Fiecare pagină: modulul, ID-ul, titlul, rutele as-built care o acoperă (azi) și starea:
 *   „as-built” = pagina există și acoperă scopul; „parțial” = există o pagină care acoperă o parte; „lipsă” = nimic.
 * Fiecare mufă: elementul (widget sau acțiune), priza (Vxx.nnn), operațiunile, domeniul. Mufele sunt ȘABLOANE pe
 * rol (punct de pornire pentru Interface Builder), nu granturi: accesul efectiv îl decide serverul (Librarian, gărzi),
 * implicit refuz. Fișier pur, fără importuri la rulare.
 */
export type ModuleId = "M01" | "M02" | "M03" | "M04" | "M05" | "M06" | "M07" | "M08" | "M09" | "M10" | "M11" | "M12" | "M13" | "M14" | "M15" | "M16";
export type Domain = "public" | "propriu" | "gospodaria" | "teritoriu" | "regiune" | "toate" | "sarcina" | "tura" | "investitii" | "mandat" | "agregat" | "atribuit";
export type PageStatus = "as-built" | "parțial" | "lipsă";

export interface Mufa {
  element: string;
  socket: string;
  ops: Operation[];
  domain: Domain;
}
export interface Page {
  id: string;
  module: ModuleId;
  title: string;
  routes: string[];
  status: PageStatus;
  mufe: Mufa[];
  /** Contradicții / lipsuri față de as-built, de rezolvat (nu se inventează date). */
  issues?: string[];
}

export const MODULES: Record<ModuleId, { name: string; role: string; roleAsBuilt: string | null; pages: number }> = {
  M01: { name: "Website public", role: "public", roleAsBuilt: "public (fără cont)", pages: 10 },
  M02: { name: "Administrator (Central Command)", role: "admin", roleAsBuilt: "admin", pages: 20 },
  M03: { name: "Manager local", role: "manager-local", roleAsBuilt: "manager-local", pages: 11 },
  M04: { name: "Gospodar", role: "gospodar", roleAsBuilt: "gospodar", pages: 11 },
  M05: { name: "Client", role: "client", roleAsBuilt: "client (+ acces cu cod de comandă)", pages: 8 },
  M06: { name: "Curier", role: "curier", roleAsBuilt: "fără cont: cod de tură + PIN", pages: 7 },
  M07: { name: "Investitor", role: "investitor", roleAsBuilt: "investitor", pages: 8 },
  M08: { name: "Asistent operațional local", role: "asistent", roleAsBuilt: null, pages: 7 },
  M09: { name: "Aprovizionare", role: "aprovizionare", roleAsBuilt: null, pages: 9 },
  M10: { name: "Contabilitate", role: "contabil", roleAsBuilt: null, pages: 10 },
  M11: { name: "Calitate și conformitate", role: "calitate", roleAsBuilt: null, pages: 8 },
  M12: { name: "Agenți AI", role: "agent-ai", roleAsBuilt: null, pages: 8 },
  M13: { name: "Manager regional", role: "manager-regional", roleAsBuilt: "manager-zonal (aproximativ)", pages: 9 },
  M14: { name: "Customer Care", role: "customer-care", roleAsBuilt: null, pages: 7 },
  M15: { name: "Marketing și dezvoltare", role: "marketing", roleAsBuilt: null, pages: 8 },
  M16: { name: "Juridic și contracte", role: "juridic", roleAsBuilt: null, pages: 9 },
};

const OPS: Record<string, Operation> = { V: "vizualizare", I: "introducere", M: "modificare", D: "descarcare", E: "export", A: "aprobare", X: "executare" };
/** m("tabel loturi", "V04.001", "VE", "toate") */
const m = (element: string, socket: string, ops: string, domain: Domain): Mufa => ({ element, socket, ops: [...ops].map((c) => OPS[c]), domain });
const P = (module: ModuleId, id: string, title: string, routes: string[], status: PageStatus, mufe: Mufa[], issues?: string[]): Page => ({ id, module, title, routes, status, mufe, issues });

export const PAGES: readonly Page[] = [
  // ───────────── M01 Website public
  P("M01", "W01", "Home", ["/"], "as-built", [m("prezentare + CTA", "V05.004", "V", "public"), m("cifre", "V15.001", "V", "public")]),
  P("M01", "W02", "Produse (pui de vară / iarnă)", ["/precomanda"], "parțial", [m("tip produs", "V04.012", "V", "public"), m("preț/kg", "V05.005", "V", "public"), m("disponibilitate", "V05.004", "V", "public")], ["pagină dedicată de produse lipsă; tipul vară/iarnă nu se alege încă la precomandă"]),
  P("M01", "W03", "Cum funcționează", ["/cum-functioneaza"], "as-built", [m("pași și FAQ", "V05.005", "V", "public")]),
  P("M01", "W04", "Gospodării și zone", ["/gospodarii", "/gospodarii/[slug]"], "as-built", [m("hartă / listă", "V03.010", "V", "public"), m("cifrele fișei", "V15.004", "V", "public"), m("documente afișate", "V13.002", "VD", "public"), m("zone", "V02.001", "V", "public")]),
  P("M01", "W05", "Configurare comandă", ["/precomanda"], "as-built", [m("cantitate, zonă, estimare", "V05.005", "V", "public"), m("capacitate (server)", "V05.004", "V", "public")]),
  P("M01", "W06", "Checkout", ["/precomanda"], "as-built", [m("plasează comanda", "V05.010", "X", "public")]),
  P("M01", "W07", "Confirmare și urmărire", ["/comanda", "/comanda/[token]", "/trasabilitate", "/trasabilitate/[cod]"], "as-built", [m("comanda mea (cod secret)", "V05.002", "V", "propriu"), m("trasabilitate lot", "V04.003", "V", "public")]),
  P("M01", "W08", "Despre și parteneriat", ["/despre-noi", "/devino-partener", "/in-curand"], "as-built", [m("formular interes gospodărie", "V03.007", "I", "public")], ["A03: cererea de pe site nu înseamnă înregistrare; înregistrarea o face managerul local în teren (lipsă)"]),
  P("M01", "W09", "Ajutor și contact", ["/contact"], "as-built", [m("formular contact", "V05.009", "I", "public")]),
  P("M01", "W10", "Legal și confidențialitate", ["/confidentialitate", "/legislatie"], "as-built", [m("surse legislative", "V12.005", "V", "public")]),

  // ───────────── M02 Administrator
  P("M02", "A01", "Home / Operational Map", ["/admin", "/admin/azi", "/admin/monitorizare"], "parțial", [m("hartă + 12 straturi", "V02.004", "V", "toate"), m("indicatori rețea / producție / comercial", "V15.002", "VE", "toate"), m("indicatori financiari", "V06.001", "V", "toate"), m("alerte", "V04.011", "V", "toate")], ["harta dominantă cu arcuri comandă–lot, straturile și preseturile nu există; azi: tablou + listă"]),
  P("M02", "A02", "Producție", ["/admin/loturi"], "parțial", [m("calendar cicluri", "V04.010", "VE", "toate"), m("efectiv, mortalitate", "V04.002", "V", "toate"), m("mortalitate", "V04.004", "V", "toate"), m("consum furaje", "V04.005", "V", "toate"), m("cost real/kg", "V06.002", "V", "toate")], ["calendarul cu bare și comparațiile vară/iarnă lipsesc"]),
  P("M02", "A03", "Gospodării", ["/admin/gospodarii", "/admin/gospodarii/[slug]", "/admin/gospodarii/[slug]/regim", "/admin/parteneri"], "parțial", [m("registru", "V03.001", "VIME", "toate"), m("fișă", "V03.002", "VM", "toate"), m("stadiu onboarding", "V03.003", "VM", "toate"), m("teren", "V04.009", "V", "toate"), m("suprafață (confirmare)", "V03.004", "VM", "toate"), m("cont Producător Local", "V03.006", "VM", "toate"), m("activare / suspendare", "V03.008", "XA", "toate")], ["cele 7 stadii de onboarding lipsesc (as-built: activ/inactiv + regim)", "as-built: adminul creează gospodăria; A03: managerul local, în teren"]),
  P("M02", "A04", "Loturi", ["/admin/loturi", "/admin/loturi/[cod]/decont"], "as-built", [m("registru loturi", "V04.001", "VIME", "toate"), m("jurnal", "V04.007", "V", "toate"), m("cântărire carcasă", "V04.006", "VI", "toate"), m("decontări", "V06.007", "V", "toate"), m("tip vară/iarnă", "V04.012", "VM", "toate")]),
  P("M02", "A05", "Comenzi", ["/admin", "/admin/comenzi/[number]", "/admin/comenzi/[number]/contract"], "parțial", [m("registru precomenzi", "V05.001", "VME", "toate"), m("alocare", "V05.003", "X", "toate"), m("avans", "V06.006", "VA", "toate"), m("contract", "V13.006", "VD", "toate"), m("anulare", "V05.013", "X", "toate")], ["modurile Kanban / calendar / hartă lipsesc"]),
  P("M02", "A06", "Clienți (CRM)", [], "lipsă", [m("registru clienți", "V05.006", "VE", "toate"), m("recenzii", "V05.007", "V", "toate")], ["CRM propriu lipsă; clienții se văd doar prin comenzi"]),
  P("M02", "A07", "Financiar", ["/admin/loturi/[cod]/decont"], "parțial", [m("decontări", "V06.007", "VE", "toate"), m("reconciliere", "V06.008", "VE", "toate"), m("registre gospodării", "V06.005", "VE", "toate"), m("tarife", "V06.009", "V", "toate"), m("decontează", "V06.014", "X", "toate"), m("plăți bancare", "V06.010", "V", "toate")], ["terminalul financiar (cash flow, panouri) lipsește; plățile bancare nu sunt modelate"]),
  P("M02", "A08", "Investiții", ["/admin/investitii", "/admin/investitii/[id]"], "parțial", [m("portofoliu", "V07.001", "VIME", "toate"), m("plan și sold", "V07.002", "VM", "toate"), m("rambursări", "V07.003", "V", "toate"), m("deviz și oferte", "V07.005", "V", "toate"), m("acte", "V13.003", "VID", "toate")], ["devizul / ofertele lipsesc"]),
  P("M02", "A09", "Aprovizionare", [], "lipsă", [m("necesar", "V08.001", "VE", "toate"), m("furnizori", "V08.002", "VIM", "toate"), m("stocuri", "V08.005", "V", "toate"), m("prețuri pui / furaj", "V08.007", "VM", "toate")]),
  P("M02", "A10", "Procesare în gospodărie", ["/admin/loturi/[cod]/decont"], "parțial", [m("programări", "V09.001", "V", "toate"), m("cântărire lot", "V09.002", "X", "toate"), m("cântărire colete", "V09.003", "VM", "toate")], ["programarea sacrificării și checklistul lipsesc"]),
  P("M02", "A11", "Logistică", ["/admin/livrari", "/admin/livrari/[id]", "/admin/livrari/etichete", "/admin/zone"], "as-built", [m("ture", "V10.001", "VME", "toate"), m("colete", "V10.002", "V", "toate"), m("traseu", "V10.004", "V", "toate"), m("zone", "V02.001", "VIM", "toate"), m("setări livrare", "V10.008", "VM", "toate")]),
  P("M02", "A12", "Manageri", ["/admin/utilizatori"], "parțial", [m("manageri și teritorii", "V11.001", "VIM", "toate"), m("teritoriu", "V02.002", "VM", "toate"), m("remunerație", "V06.004", "V", "toate")], ["pagină dedicată de manageri lipsă (sunt în Utilizatori)"]),
  P("M02", "A13", "Resurse umane", ["/admin/utilizatori"], "parțial", [m("utilizatori și roluri", "V01.001", "VIM", "toate"), m("roluri", "V01.002", "VM", "toate"), m("contracte / instruiri", "V11.005", "V", "toate")], ["un singur rol pe cont as-built"]),
  P("M02", "A14", "Calitate", ["/admin/calitate"], "parțial", [m("incidente la primire", "V12.002", "V", "toate"), m("inspecții", "V12.001", "V", "toate"), m("regim gospodării", "V12.004", "VM", "toate")], ["inspecțiile și restricțiile lipsesc"]),
  P("M02", "A15", "Documente", ["/admin/documente", "/admin/gospodarii/[slug]/documente"], "as-built", [m("arhivă", "V13.001", "VIDEA", "toate"), m("afișare publică", "V13.002", "A", "toate"), m("expirări", "V13.005", "V", "toate")]),
  P("M02", "A16", "Analiză", ["/cifre"], "parțial", [m("indicatori", "V15.002", "VE", "toate"), m("cifre publice", "V15.001", "V", "toate"), m("rapoarte salvate", "V15.003", "VIE", "toate")], ["laboratorul analitic lipsește"]),
  P("M02", "A17", "Simulator", [], "lipsă", [m("simulator lei/kg", "V07.006", "VXE", "toate"), m("tarife", "V06.009", "V", "toate")], ["motorul există (economy-v2), pagina nu"]),
  P("M02", "A18", "Agenți AI", [], "lipsă", [m("agenți", "V16.001", "VIM", "toate"), m("recomandări", "V16.003", "VA", "toate")]),
  P("M02", "A19", "VAMA", ["/admin/setari/acces"], "parțial", [m("catalog porturi", "V18.001", "V", "toate"), m("previzualizare", "V18.004", "X", "toate"), m("versiuni configurație", "V18.003", "VIA", "toate")], ["publicarea configurației (versiuni, aprobare) lipsește; azi doar citire + prototip"]),
  P("M02", "A20", "Setări și diagnostic", ["/admin/diagnostic", "/admin/preturi", "/admin/legislatie", "/admin/mesaje", "/admin/interes"], "parțial", [m("diagnostic", "V17.002", "V", "toate"), m("raport turn", "V17.003", "V", "toate"), m("audit", "V17.001", "VE", "toate"), m("prețul sezonului", "V05.005", "VM", "toate"), m("tarife", "V06.009", "V", "toate"), m("backup", "V17.005", "V", "toate"), m("integrări", "V17.006", "V", "toate")], ["auditul nu are încă pagină de consultare; backup / integrări nu sunt în aplicație"]),

  // ───────────── M03 Manager local
  P("M03", "ML01", "Astăzi", ["/cont/manager"], "as-built", [m("ziua gospodarilor", "V04.008", "V", "teritoriu"), m("semnale", "V04.011", "V", "teritoriu")]),
  P("M03", "ML02", "Gospodării și integrare", ["/cont/manager/gospodarii/[slug]", "/cont/manager/cereri"], "parțial", [m("gospodăriile mele", "V03.001", "V", "teritoriu"), m("înregistrare în teren", "V03.009", "X", "teritoriu"), m("stadiu", "V03.003", "VM", "teritoriu"), m("documente onboarding", "V13.001", "I", "teritoriu")], ["as-built 30.11 (#145): evaluarea cererilor, măsurarea terenului, pașii modernizării; lipsește înregistrarea gospodăriei direct de manager (cererea vine din formularul public)"]),
  P("M03", "ML03", "Loturi", ["/cont/manager/gospodarii/[slug]"], "parțial", [m("loturi", "V04.001", "V", "teritoriu"), m("planifică lot", "V04.014", "X", "teritoriu"), m("jurnal", "V04.007", "V", "teritoriu")], ["A04: managerul planifică și deschide lotul (as-built: gospodarul / adminul)"]),
  P("M03", "ML04", "Comenzi", ["/cont/manager/comenzi"], "as-built", [m("comenzi (telefon mascat)", "V05.001", "V", "teritoriu")]),
  P("M03", "ML05", "Aprovizionare", [], "lipsă", [m("necesar", "V08.001", "V", "teritoriu"), m("distribuție", "V08.005", "VM", "teritoriu")]),
  P("M03", "ML06", "Sacrificare și cântărire", [], "lipsă", [m("programare", "V09.001", "VIM", "teritoriu"), m("cântărire lot", "V04.006", "V", "teritoriu")]),
  P("M03", "ML07", "Livrări", [], "lipsă", [m("ture", "V10.001", "V", "teritoriu"), m("colete", "V10.002", "V", "teritoriu")]),
  P("M03", "ML08", "Sarcini și asistenți", [], "lipsă", [m("sarcini", "V11.002", "VIM", "teritoriu"), m("asistenți", "V11.003", "V", "teritoriu")]),
  P("M03", "ML09", "Financiar și remunerații", [], "lipsă", [m("remunerația mea (1 leu/kg)", "V06.004", "V", "propriu")]),
  P("M03", "ML10", "Documente și calitate", [], "lipsă", [m("documente afișate", "V13.002", "VD", "teritoriu"), m("incidente", "V12.002", "V", "teritoriu")], ["centrala: managerii nu văd actele gospodăriei (mufă de pus la decizia fondatorului)"]),
  P("M03", "ML11", "Rapoarte și setări", [], "lipsă", [m("indicatori", "V15.002", "VE", "teritoriu"), m("profil", "V01.003", "VM", "propriu")]),

  // ───────────── M04 Gospodar
  P("M04", "G01", "Astăzi / Home", ["/cont/gospodar"], "as-built", [m("îngrijirea de azi", "V04.008", "VI", "gospodaria"), m("lotul curent", "V04.001", "V", "gospodaria"), m("rezumat zilnic", "V14.002", "V", "gospodaria")]),
  P("M04", "G02", "Gospodăria mea", ["/cont/gospodar"], "as-built", [m("fișa", "V03.002", "V", "gospodaria"), m("teren", "V03.004", "VI", "gospodaria"), m("cont Producător Local", "V03.006", "V", "gospodaria")]),
  P("M04", "G03", "Loturi", ["/cont/gospodar"], "as-built", [m("loturi", "V04.001", "VIM", "gospodaria"), m("țarcuri", "V04.009", "VM", "gospodaria"), m("tip vară/iarnă", "V04.012", "VI", "gospodaria")]),
  P("M04", "G04", "Jurnal zilnic", ["/cont/gospodar/jurnal"], "as-built", [m("jurnal", "V04.007", "VI", "gospodaria"), m("fotografii", "V04.013", "VI", "gospodaria"), m("mortalitate", "V04.004", "V", "gospodaria")]),
  P("M04", "G05", "Aprovizionare și stocuri", [], "lipsă", [m("recepții", "V08.006", "VI", "gospodaria"), m("stocuri", "V08.005", "V", "gospodaria")]),
  P("M04", "G06", "Comenzi", ["/cont/gospodar"], "as-built", [m("comenzile lotului (cu contact)", "V05.001", "V", "gospodaria"), m("avans", "V06.006", "V", "gospodaria")]),
  P("M04", "G07", "Sacrificare și cântărire", ["/cont/gospodar"], "parțial", [m("cântărire colet + etichetă", "V09.004", "X", "gospodaria"), m("greutate colet", "V09.003", "VI", "gospodaria"), m("cântărire lot", "V09.002", "X", "gospodaria")], ["cântărirea lotului o face azi doar adminul"]),
  P("M04", "G08", "Predare și livrări", ["/cont/gospodar", "/cont/gospodar/ture/[id]", "/cont/gospodar/etichete"], "as-built", [m("ture", "V10.001", "VIM", "gospodaria"), m("colete", "V10.002", "V", "gospodaria"), m("acces curier", "V10.006", "X", "gospodaria")]),
  P("M04", "G09", "Financiar și investiții", ["/cont/gospodar/documente"], "parțial", [m("registru", "V06.005", "VIM", "gospodaria"), m("decontări", "V06.007", "V", "gospodaria"), m("plan de finanțare", "V07.002", "V", "gospodaria")], ["decontările nu apar încă în panoul gospodarului"]),
  P("M04", "G10", "Documente, calitate și comunicare", ["/cont/gospodar/documente", "/cont/gospodar/legislatie"], "as-built", [m("documentele mele", "V13.001", "VIDE", "gospodaria"), m("legislație", "V12.005", "V", "public"), m("notificări", "V14.001", "V", "propriu")]),
  P("M04", "G11", "Rapoarte și setări", ["/cont/gospodar/securitate"], "parțial", [m("securitate / MFA", "V01.004", "X", "propriu"), m("profil", "V01.003", "VM", "propriu")]),

  // ───────────── M05 Client
  P("M05", "C01", "Acasă / Comanda mea", ["/cont/client", "/comanda/[token]"], "as-built", [m("comanda mea", "V05.002", "V", "propriu")]),
  P("M05", "C02", "Comenzile mele", ["/cont/client"], "as-built", [m("comenzi", "V05.002", "VE", "propriu"), m("anulare", "V05.013", "X", "propriu")]),
  P("M05", "C03", "Urmărire creștere și trasabilitate", ["/cont/client/crestere", "/cont/client/crestere/tarc/[lot]/[pen]", "/cont/client/crestere/gospodarie/[slug]", "/comanda/[token]", "/trasabilitate/[cod]"], "as-built", [m("ziua lotului", "V04.003", "V", "propriu"), m("documente afișate", "V13.002", "VD", "propriu")]),
  P("M05", "C04", "Plăți și documente", ["/cont/client/contract", "/comanda/[token]/contract"], "parțial", [m("avans", "V06.006", "V", "propriu"), m("contract", "V13.006", "VD", "propriu"), m("factura de avans", "V13.006", "VD", "propriu")]),
  P("M05", "C05", "Livrare", ["/livrare/[token]", "/confirmare/[token]"], "as-built", [m("coletul meu", "V10.002", "V", "propriu"), m("confirm primirea", "V10.005", "X", "propriu")]),
  P("M05", "C06", "Ajutor și reclamații", ["/contact", "/evaluare/[token]"], "parțial", [m("reclamație", "V05.012", "I", "propriu"), m("evaluare", "V05.014", "X", "propriu")], ["reclamațiile structurate lipsesc"]),
  P("M05", "C07", "Notificări", [], "lipsă", [m("notificări", "V14.001", "V", "propriu")]),
  P("M05", "C08", "Profil și setări", ["/cont"], "parțial", [m("profil", "V01.003", "VM", "propriu")]),

  // ───────────── M06 Curier
  P("M06", "CU01", "Astăzi / Home", ["/livrare/c/[token]"], "parțial", [m("tura de azi", "V10.001", "V", "tura")], ["curierul nu are cont: acces pe cod de tură + PIN"]),
  P("M06", "CU02", "Preluări", ["/livrare/c/[token]"], "as-built", [m("ridicare colete", "V10.005", "X", "tura"), m("temperatură + dovezi", "V10.007", "I", "tura")]),
  P("M06", "CU03", "Traseu și navigare", ["/livrare/c/[token]"], "as-built", [m("traseu", "V10.004", "V", "tura")]),
  P("M06", "CU04", "Livrări", ["/livrare/c/[token]"], "as-built", [m("predare", "V10.005", "X", "tura"), m("colete (kg)", "V10.002", "V", "tura")]),
  P("M06", "CU05", "Incidente și conformitate", ["/livrare/c/[token]"], "parțial", [m("prelungire / incident", "V10.003", "V", "tura")]),
  P("M06", "CU06", "Financiar și istoric", [], "lipsă", [m("remunerație (tarif de stabilit)", "V06.015", "V", "propriu")]),
  P("M06", "CU07", "Profil și setări", [], "lipsă", [m("profil", "V01.003", "VM", "propriu")], ["fără cont de curier as-built"]),

  // ───────────── M07 Investitor
  P("M07", "I01", "Home / Portofoliu", ["/cont/investitor"], "as-built", [m("investițiile mele", "V07.001", "V", "investitii"), m("monitorizare creștere", "V04.003", "V", "investitii")]),
  P("M07", "I02", "Oportunități de finanțare", [], "lipsă", [m("oportunități", "V07.004", "V", "agregat")]),
  P("M07", "I03", "Investițiile mele", ["/cont/investitor/[id]"], "as-built", [m("investiția", "V07.001", "V", "investitii"), m("cifre gospodărie", "V06.005", "V", "investitii")]),
  P("M07", "I04", "Rambursări și remunerație", [], "lipsă", [m("rambursări", "V07.003", "V", "investitii"), m("sold", "V07.002", "V", "investitii")]),
  P("M07", "I05", "Simulator investițional", [], "lipsă", [m("simulator", "V07.006", "VX", "propriu")]),
  P("M07", "I06", "Documente și contracte", ["/cont/investitor/[id]"], "as-built", [m("actele investiției", "V13.003", "VD", "investitii")]),
  P("M07", "I07", "Rapoarte și notificări", [], "lipsă", [m("notificări", "V14.001", "V", "propriu")]),
  P("M07", "I08", "Profil și setări", ["/cont"], "parțial", [m("profil", "V01.003", "VM", "propriu")]),

  // ───────────── M08 Asistent operațional local (rol lipsă)
  P("M08", "AS01", "Astăzi", [], "lipsă", [m("sarcini", "V11.002", "VM", "sarcina")]),
  P("M08", "AS02", "Calendar și disponibilitate", [], "lipsă", [m("disponibilitate", "V11.005", "VM", "propriu")]),
  P("M08", "AS03", "Sprijin procesare", [], "lipsă", [m("checklist", "V09.005", "VI", "sarcina")]),
  P("M08", "AS04", "Cântărire și ambalare", [], "lipsă", [m("greutate colet", "V09.003", "VI", "sarcina")]),
  P("M08", "AS05", "Predare și sprijin livrare", [], "lipsă", [m("colete", "V10.002", "V", "sarcina")]),
  P("M08", "AS06", "Remunerație și istoric", [], "lipsă", [m("remunerație (tarif de stabilit)", "V06.015", "V", "propriu")]),
  P("M08", "AS07", "Profil și suport", [], "lipsă", [m("profil", "V01.003", "VM", "propriu")]),

  // ───────────── M09 Aprovizionare (rol lipsă)
  P("M09", "AP01", "Home", [], "lipsă", [m("necesar", "V08.001", "V", "mandat"), m("stocuri", "V08.005", "V", "mandat")]),
  P("M09", "AP02", "Necesar", [], "lipsă", [m("necesar", "V08.001", "VE", "mandat")]),
  P("M09", "AP03", "Furnizori", [], "lipsă", [m("furnizori", "V08.002", "VIM", "mandat")]),
  P("M09", "AP04", "Catalog", [], "lipsă", [m("catalog", "V08.003", "VIM", "mandat")]),
  P("M09", "AP05", "Oferte și achiziții", [], "lipsă", [m("achiziții", "V08.004", "VIA", "mandat")]),
  P("M09", "AP06", "Stocuri și distribuție", [], "lipsă", [m("stocuri", "V08.005", "VIM", "mandat")]),
  P("M09", "AP07", "Recepții și diferențe", [], "lipsă", [m("recepții", "V08.006", "VA", "mandat")]),
  P("M09", "AP08", "Analiză și rapoarte", [], "lipsă", [m("indicatori", "V15.002", "VE", "mandat")]),
  P("M09", "AP09", "Sarcini și setări", [], "lipsă", [m("sarcini", "V11.002", "VM", "propriu")]),

  // ───────────── M10 Contabilitate (rol lipsă)
  P("M10", "CT01", "Home", [], "lipsă", [m("excepții", "V06.008", "V", "mandat")]),
  P("M10", "CT02", "Entități și mandate", [], "lipsă", [m("mandate", "V13.007", "V", "mandat")]),
  P("M10", "CT03", "Documente contabile", [], "lipsă", [m("facturi", "V06.011", "VIDE", "mandat"), m("registre", "V06.005", "VE", "mandat")]),
  P("M10", "CT04", "Tranzacții și reconciliere", [], "lipsă", [m("tranzacții", "V06.010", "VA", "mandat")]),
  P("M10", "CT05", "Costuri lot", [], "lipsă", [m("cost real/kg", "V06.002", "VE", "mandat")]),
  P("M10", "CT06", "Decontări", [], "lipsă", [m("decontări", "V06.007", "VAE", "mandat"), m("decontează", "V06.014", "X", "mandat")]),
  P("M10", "CT07", "Investiții", [], "lipsă", [m("plan și sold", "V07.002", "VE", "mandat")]),
  P("M10", "CT08", "Fiscalitate și raportare", [], "lipsă", [m("fiscalitate", "V06.012", "VE", "mandat")]),
  P("M10", "CT09", "Închidere perioadă", [], "lipsă", [m("închidere", "V06.013", "XA", "mandat")]),
  P("M10", "CT10", "Setări și audit", [], "lipsă", [m("audit propriu", "V17.001", "V", "propriu")]),

  // ───────────── M11 Calitate (rol lipsă)
  P("M11", "Q01", "Home", ["/admin/calitate"], "parțial", [m("incidente", "V12.002", "V", "mandat")]),
  P("M11", "Q02", "Calendar inspecții", [], "lipsă", [m("inspecții", "V12.001", "VIM", "mandat")]),
  P("M11", "Q03", "Verificare în teren", [], "lipsă", [m("checklist", "V12.001", "VI", "mandat")]),
  P("M11", "Q04", "Registru conformitate", [], "lipsă", [m("regim", "V12.004", "V", "mandat")]),
  P("M11", "Q05", "Incidente și remediere", [], "lipsă", [m("incidente", "V12.002", "VM", "mandat")]),
  P("M11", "Q06", "Restricții și trasabilitate", [], "lipsă", [m("restricții", "V12.003", "XA", "mandat")]),
  P("M11", "Q07", "Documente", [], "lipsă", [m("autorizări", "V13.001", "VIDA", "mandat")]),
  P("M11", "Q08", "Rapoarte și setări", [], "lipsă", [m("indicatori", "V15.002", "VE", "mandat")]),

  // ───────────── M12 Agenți AI (lipsă)
  P("M12", "AI01", "Home", [], "lipsă", [m("agenți", "V16.001", "V", "toate")]),
  P("M12", "AI02", "Catalog agenți", [], "lipsă", [m("agenți", "V16.001", "VIM", "toate"), m("identități", "V01.005", "VI", "toate")]),
  P("M12", "AI03", "Mufe și politici", [], "lipsă", [m("configurație acces", "V18.003", "VIA", "toate")]),
  P("M12", "AI04", "Sarcini", [], "lipsă", [m("sarcini agenți", "V16.002", "VIM", "toate")]),
  P("M12", "AI05", "Recomandări", [], "lipsă", [m("recomandări", "V16.003", "VA", "toate")]),
  P("M12", "AI06", "Coordonare", [], "lipsă", [m("sarcini agenți", "V16.002", "VM", "toate")]),
  P("M12", "AI07", "Evaluare și costuri", [], "lipsă", [m("jurnal și costuri", "V16.004", "VE", "toate")]),
  P("M12", "AI08", "Audit și control", [], "lipsă", [m("jurnal", "V16.004", "V", "toate"), m("audit", "V17.001", "V", "toate")]),

  // ───────────── M13 Manager regional (≈ manager-zonal as-built)
  P("M13", "R01", "Home", ["/cont/manager"], "parțial", [m("ziua regiunii", "V04.008", "V", "regiune"), m("semnale", "V04.011", "V", "regiune")], ["as-built: manager-zonal pe comune, nu pe regiune"]),
  P("M13", "R02", "Manageri locali", [], "lipsă", [m("manageri", "V11.001", "V", "regiune")]),
  P("M13", "R03", "Gospodării și extindere", ["/cont/manager/gospodarii/[slug]"], "parțial", [m("gospodării", "V03.001", "V", "regiune"), m("stadiu", "V03.003", "V", "regiune")]),
  P("M13", "R04", "Producție și comercial", ["/cont/manager/comenzi"], "parțial", [m("loturi", "V04.001", "V", "regiune"), m("comenzi (mascat)", "V05.001", "V", "regiune")]),
  P("M13", "R05", "Aprovizionare și logistică", [], "lipsă", [m("necesar", "V08.001", "V", "regiune"), m("ture", "V10.001", "V", "regiune")]),
  P("M13", "R06", "Calitate și incidente", [], "lipsă", [m("incidente", "V12.002", "V", "regiune")]),
  P("M13", "R07", "Sarcini și echipă", [], "lipsă", [m("sarcini", "V11.002", "VIM", "regiune")]),
  P("M13", "R08", "Financiar și remunerație", [], "lipsă", [m("remunerație (tarif de stabilit)", "V06.015", "V", "propriu")]),
  P("M13", "R09", "Rapoarte și setări", [], "lipsă", [m("indicatori", "V15.002", "VE", "regiune")]),

  // ───────────── M14 Customer Care (lipsă)
  P("M14", "CC01", "Home", [], "lipsă", [m("solicitări", "V05.012", "V", "atribuit")]),
  P("M14", "CC02", "Inbox și conversații", ["/admin/mesaje"], "parțial", [m("mesaje", "V05.009", "VM", "atribuit"), m("mesagerie", "V14.003", "VI", "atribuit")]),
  P("M14", "CC03", "Fișă client / comandă", [], "lipsă", [m("comanda", "V05.001", "V", "atribuit")]),
  P("M14", "CC04", "Modificări și reclamații", [], "lipsă", [m("reclamații", "V05.012", "VIM", "atribuit")]),
  P("M14", "CC05", "Anulări și rambursări", [], "lipsă", [m("anulare", "V05.013", "XA", "atribuit")]),
  P("M14", "CC06", "Bază de cunoștințe", [], "lipsă", [m("FAQ / legislație", "V12.005", "V", "public")]),
  P("M14", "CC07", "Performanță și setări", [], "lipsă", [m("indicatori", "V15.002", "VE", "agregat")]),

  // ───────────── M15 Marketing (lipsă)
  P("M15", "MK01", "Home", [], "lipsă", [m("indicatori", "V15.002", "V", "agregat")]),
  P("M15", "MK02", "Hartă cerere / ofertă", [], "lipsă", [m("hartă agregată", "V02.004", "V", "agregat")]),
  P("M15", "MK03", "Campanii", [], "lipsă", [m("campanii", "V05.011", "VIMA", "toate")]),
  P("M15", "MK04", "Conținut și produse", [], "lipsă", [m("tip vară/iarnă", "V04.012", "V", "public")]),
  P("M15", "MK05", "Clienți și recomandări", ["/admin/interes"], "parțial", [m("înscrieri (consimțământ)", "V05.008", "VE", "agregat")]),
  P("M15", "MK06", "Dezvoltare rețea", [], "lipsă", [m("cereri parteneriat", "V03.007", "V", "agregat")]),
  P("M15", "MK07", "Analiză comercială", [], "lipsă", [m("indicatori", "V15.002", "VE", "agregat")]),
  P("M15", "MK08", "Bugete și setări", [], "lipsă", [m("rapoarte", "V15.003", "VI", "propriu")]),

  // ───────────── M16 Juridic (lipsă)
  P("M16", "J01", "Home", [], "lipsă", [m("contracte", "V13.006", "V", "mandat")]),
  P("M16", "J02", "Registru contracte", [], "lipsă", [m("contracte", "V13.006", "VD", "mandat")]),
  P("M16", "J03", "Mandate", [], "lipsă", [m("mandate", "V13.007", "VIA", "mandat")]),
  P("M16", "J04", "Șabloane și documente", [], "lipsă", [m("șabloane", "V13.008", "VIA", "mandat")]),
  P("M16", "J05", "Flux contractare", [], "lipsă", [m("contracte", "V13.006", "VA", "mandat")]),
  P("M16", "J06", "Obligații și termene", [], "lipsă", [m("expirări", "V13.005", "V", "mandat")]),
  P("M16", "J07", "Incidente și litigii", [], "lipsă", [m("documente", "V13.001", "V", "mandat")]),
  P("M16", "J08", "Conformitate și rapoarte", ["/admin/legislatie"], "parțial", [m("legislație", "V12.005", "VIM", "mandat")]),
  P("M16", "J09", "Setări și audit", [], "lipsă", [m("audit propriu", "V17.001", "V", "propriu")]),
];
