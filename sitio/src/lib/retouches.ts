// Plan de retoques: notas de src/data/retouches.json + frente vigente + propuesta del lote en votación.
import plan from "@data/retouches.json";
import batch from "@repo/web/revision/revision-tanda-03-impresion-ronda-2/lote.json";
import { estadosEdicion, oficial, recursoEdicion, tercera } from "./editions";

export const RETOUCH_BATCH = "revision-tanda-03-impresion-ronda-2";
export const proposalCount = batch.cartas.length;

const proposals = new Map(batch.cartas.map((card) => [card.id, card.a]));
const current = new Map(tercera.cartas.map((card) => [card.id, card]));

type Note = (typeof plan.arte)[number] | (typeof plan.validacion)[number];

const toRetouch = (note: Note) => {
  const card = current.get(note.id);
  if (!card) throw new Error(`Falta la carta de edición 03 ${note.id}`);
  return {
    ...note,
    proposal: proposals.get(note.id)?.ilustracion.archivo,
    name: card.nombre,
    status: estadosEdicion[card.estado as keyof typeof estadosEdicion],
    image: recursoEdicion(oficial, "frentes", card.id, card.frente.archivo),
  };
};
export type Retouch = ReturnType<typeof toRetouch>;

const isRedesign = ({ tipo }: Note) => tipo.startsWith("Rediseño");

export const retouchGroups = [
  {
    id: "localizados",
    name: "Recuperaciones y retoques",
    cards: plan.arte.filter((note) => !isRedesign(note)).map(toRetouch),
  },
  { id: "redisenos", name: "Rediseños", cards: plan.arte.filter(isRedesign).map(toRetouch) },
  { id: "validacion", name: "Frentes provisionales", cards: plan.validacion.map(toRetouch) },
];
