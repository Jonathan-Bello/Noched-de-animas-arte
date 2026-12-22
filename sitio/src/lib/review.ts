// Datos del comparador. avance.json y corredor.json los genera scripts/preparar.mjs en public/.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import index from "@repo/web/revision/lotes.json";

const readGenerated = <T>(file: string): T =>
  JSON.parse(readFileSync(join(process.cwd(), "public/web/revision", file), "utf8"));

export const reviewBatches = index.lotes;

export interface HallwayCard {
  id: string;
  nombre: string;
  estado: string;
  archivo: string;
  miniatura: string;
  sha256: string;
  lote?: string;
  opcion?: string;
}
export const hallway = readGenerated<{
  total: number;
  familias: { tipo: string; nombre: string; cartas: HallwayCard[] }[];
}>("corredor.json");

type ProposalStatus = "fuertes" | "sin_propuesta" | "por_revisar";
export const progress = readGenerated<{
  total: number;
  conteos: Record<ProposalStatus | "aprobadas" | "arte", number>;
  problematicas: { nombre: string; conservaciones: number; rondas: number }[];
  grupos: Record<ProposalStatus, string[]>;
  casos: [string, string[]][];
  rondaPendiente?: { lote: string; cartas: string[] };
}>("avance.json");

export const PROPOSAL_STATUS: Record<ProposalStatus, string> = {
  fuertes: "Propuestas fuertes",
  sin_propuesta: "Sin propuesta fuerte",
  por_revisar: "Propuestas por revisar",
};
