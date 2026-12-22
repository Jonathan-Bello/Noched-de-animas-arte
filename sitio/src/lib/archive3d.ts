// Archivo del juego 3D: une las tres listas de catalogo/archivo-3d.json en una sola forma de ficha.
import { biblioteca } from "./archive";

export interface Sheet {
  titulo: string;
  estado: string;
  original: string;
  miniatura: string;
  vista: string;
  ancho: number;
  alto: number;
  bytes: number;
}

export interface ArchiveItem {
  id: string;
  nombre: string;
  concepto: Sheet;
  hoja_3d?: Sheet;
  estado?: string;
  modelo_estado?: string;
  modelo?: { archivo: string; bytes: number };
  silueta?: string;
  cabello?: string;
  rasgos?: string;
  escala_cm?: number;
  nota_escala?: string;
  paleta?: Record<string, string>;
  estado_biografia?: string;
  fuente_diseno?: string;
  descripcion?: string;
  nota?: string;
  estado_historia?: string;
  referencia_arte_cartas?: string;
}

const { personajes, apariencias, formas_verdaderas: trueForms } = biblioteca;

export const archiveGroups = [
  {
    id: "personajes",
    title: "El elenco",
    link: `Elenco · ${personajes.length} fichas`,
    intro: `${personajes.length} fichas visuales: cinco investigadores y ocho roles. Curandero y Sensitivo son variantes de Alex.`,
    items: personajes as unknown as ArchiveItem[],
  },
  {
    id: "apariencias",
    title: "Apariencias del ánima",
    link: `Ánimas · ${apariencias.length} apariencias`,
    intro:
      "Seis siluetas del videojuego. La nube de ojos conserva su construcción original; no se sustituye por la propuesta descartada.",
    items: apariencias as unknown as ArchiveItem[],
  },
  {
    id: "formas",
    title: "Formas verdaderas · conceptos",
    link: `Formas verdaderas · ${trueForms.length} conceptos`,
    intro: `${trueForms.length} hojas conceptuales públicas. No representan modelos exclusivos implementados ni sustituyen el canon de las cartas.`,
    items: trueForms as unknown as ArchiveItem[],
  },
];
export const archiveTotal = archiveGroups.reduce((total, { items }) => total + items.length, 0);
