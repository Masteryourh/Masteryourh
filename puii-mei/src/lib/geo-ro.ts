/**
 * Reședințele de județ (coordonate aproximative, WGS84): rezerva pentru hartă când o localitate nu are încă
 * coordonate și căutarea de adrese nu răspunde. Punctul e marcat „aproximativ” (centrul județului, nu satul).
 */
export const COUNTY_SEATS: Record<string, [number, number]> = {
  Alba: [46.07, 23.58], Arad: [46.18, 21.32], Argeș: [44.86, 24.87], Bacău: [46.57, 26.91], Bihor: [47.05, 21.93],
  "Bistrița-Năsăud": [47.13, 24.49], Botoșani: [47.75, 26.67], Brașov: [45.65, 25.6], Brăila: [45.27, 27.96], București: [44.43, 26.1],
  Buzău: [45.15, 26.82], "Caraș-Severin": [45.3, 21.89], Călărași: [44.2, 27.33], Cluj: [46.77, 23.6], Constanța: [44.18, 28.63],
  Covasna: [45.86, 25.79], Dâmbovița: [44.93, 25.46], Dolj: [44.32, 23.8], Galați: [45.44, 28.05], Giurgiu: [43.9, 25.97],
  Gorj: [45.04, 23.27], Harghita: [46.36, 25.8], Hunedoara: [45.87, 22.91], Ialomița: [44.56, 27.37], Iași: [47.16, 27.59],
  Ilfov: [44.5, 26.08], Maramureș: [47.66, 23.58], Mehedinți: [44.63, 22.66], Mureș: [46.54, 24.56], Neamț: [46.93, 26.37],
  Olt: [44.43, 24.37], Prahova: [44.94, 26.03], "Satu Mare": [47.79, 22.89], Sălaj: [47.18, 23.06], Sibiu: [45.79, 24.15],
  Suceava: [47.65, 26.26], Teleorman: [43.97, 25.33], Timiș: [45.75, 21.23], Tulcea: [45.18, 28.8], Vaslui: [46.64, 27.73],
  Vâlcea: [45.1, 24.37], Vrancea: [45.7, 27.18],
};

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const SEATS = new Map(Object.entries(COUNTY_SEATS).map(([k, v]) => [fold(k), v]));

export function countySeat(county: string | undefined): { lat: number; lng: number } | null {
  const v = county ? SEATS.get(fold(county)) : undefined;
  return v ? { lat: v[0], lng: v[1] } : null;
}

export const localityKey = (village: string, county?: string) => `geo:${fold(village)}|${fold(county ?? "")}`;

/** Un punct plauzibil pentru România (protecție împotriva rezultatelor greșite ale căutării). */
export const inRomania = (p: { lat: number; lng: number }) => p.lat > 43.5 && p.lat < 48.4 && p.lng > 20.2 && p.lng < 29.8;
