// Fichas de herramientas: carta de la edición 03 + estudio de diseño de src/data/toolConcepts.json.
import concepts from "@data/toolConcepts.json";
import { oficial, rutaRecursoEdicion, tercera } from "./editions";

type EditionCard = (typeof tercera.cartas)[number];

const byId = new Map(tercera.cartas.map((card) => [card.id, card]));
const cardOf = (id: string) => {
  const card = byId.get(id);
  if (!card) throw new Error(`Falta la carta ${id} en la edición 03`);
  return card;
};

/** Ruta del frente vigente, sin la base del sitio. */
export const frontOf = (card: EditionCard) =>
  rutaRecursoEdicion(oficial, "frentes", card.id, card.frente.archivo);

export const kit = cardOf("kit");
export const ashEvidence = cardOf("ev1");
export const stalking = cardOf("h1");

export const tools = concepts.fichas.map((sheet) => {
  const card = cardOf(sheet.id);
  if (card.tipo !== "herramienta") throw new Error(`Herramienta desconocida: ${sheet.id}`);
  const basic = sheet.propuesta ?? {
    archivo: frontOf(kit),
    ancho: 580,
    alto: 880,
    recorte: sheet.recorte_kit,
  };
  if (!basic.recorte) throw new Error(`Falta la referencia básica de ${sheet.id}`);
  return { ...sheet, card, basic: { ...basic, recorte: basic.recorte } };
});

export type Tool = (typeof tools)[number];
