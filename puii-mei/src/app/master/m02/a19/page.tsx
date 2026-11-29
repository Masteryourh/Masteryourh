import type { Metadata } from "next";
import { VamaBoard } from "@/components/master/VamaBoard";

export const metadata: Metadata = { title: "A19 VAMA" };

/** MASTER/A19 — VAMA: panoul de conectare din registru, matrice editabilă doar ca ciornă locală. */
export default function A19Page() {
  return <VamaBoard />;
}
