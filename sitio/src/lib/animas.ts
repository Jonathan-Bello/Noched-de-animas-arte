// Las 21 ánimas para la wiki.
// Datos de juego (evidencias, Espanto, umbral): catálogo del juego. Leyenda impresa: data/leyendas.json.
// Rasgos: fabrica/PERSONAJES.md. Origen y fuentes: data/animas.json. Formas 3D: catalogo/archivo-3d.json.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import lore from "../data/animas.json";
import archivo3d from "../../../catalogo/archivo-3d.json";
import { cartas, leyendaDe, iconoEvidencia, type CartaJuego } from "./datos";
import { estadosEdicion, oficial, rutaRecursoEdicion, tercera } from "./ediciones";

const biblia = readFileSync(join(process.cwd(), "..", "fabrica/PERSONAJES.md"), "utf8");
const rasgosPorNombre = new Map(
  biblia.split("\n")
    .filter((l) => /^\| \d+ \|/.test(l))
    .map((l) => l.slice(1, -1).split("|").map((c) => c.trim()))
    .map(([, nombre, rasgos, paleta]) => [nombre, { rasgos, paleta }]),
);

export interface Fuente { titulo: string; autor: string; medio?: string; anio?: string; tipo: string; url: string }
interface Lore {
  region: string; raiz: string; entrada: string; origen: string[]; aspecto: string;
  fuentes: Fuente[];
  variantes: { titulo: string; texto: string; fuentes: number[] }[];
  juego: { identidad: string; espanto: string };
  relacionadas: string[];
}

export interface Anima {
  id: string; numero: number; nombre: string;
  identidad: CartaJuego; espanto?: CartaJuego;
  evidencias: { nombre: string; icono: string }[];
  leyenda?: string; rasgos?: string; paleta?: string;
  lore: Lore;
  forma3d?: { id: string; nombre: string };
}

export const animas: Anima[] = cartas
  .filter((c) => c.tipo === "identidad")
  .map((identidad, i) => {
    const id = identidad.id.replace(/^id_/, "");
    const datos = (lore.animas as Record<string, Lore>)[id];
    if (!datos) throw new Error(`Falta el lore de ${id} en data/animas.json`);
    const forma = archivo3d.formas_verdaderas.find((f) => f.referencia_arte_cartas === identidad.id_arte);
    const biblia = rasgosPorNombre.get(identidad.nombre);
    return {
      id, numero: i + 1, nombre: identidad.nombre, identidad,
      espanto: cartas.find((c) => c.id === `es_${id}`),
      evidencias: (identidad.evidencias ?? []).map((nombre) => ({ nombre, icono: iconoEvidencia(nombre) })),
      leyenda: leyendaDe(identidad),
      rasgos: biblia?.rasgos, paleta: biblia?.paleta,
      lore: datos,
      forma3d: forma ? { id: forma.id, nombre: forma.nombre } : undefined,
    };
  });

const frentesVigentes = new Map(tercera.cartas.map(carta => [carta.id, carta]));
export const frenteVigente = (c: CartaJuego) => {
  const frente = frentesVigentes.get(c.id);
  if (!frente) throw new Error(`No hay un frente de edición 03 para ${c.id}`);
  return frente;
};
export const imagenCarta = (c: CartaJuego) => {
  const { id, frente } = frenteVigente(c);
  return rutaRecursoEdicion(oficial, "frentes", id, frente.archivo);
};
export const estadoFrente = (c: CartaJuego) => estadosEdicion[frenteVigente(c).estado];
