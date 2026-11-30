/** Garda mediului DEMO (pură, testabilă): activ doar cu DEMO_MODE=1 și NICIODATĂ în producția Vercel. */
export function demoActive(env: Record<string, string | undefined>): boolean {
  if (env.VERCEL_ENV === "production") return false;
  return env.DEMO_MODE === "1";
}
