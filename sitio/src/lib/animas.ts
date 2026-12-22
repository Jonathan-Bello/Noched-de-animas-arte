// Las 21 ánimas para la wiki.
// Datos de juego (evidencias, Espanto, umbral): catálogo del juego. Leyenda impresa: data/legends.json.
// Rasgos: fabrica/PERSONAJES.md. Origen y fuentes: content/animas/. Formas 3D: catalogo/archivo-3d.json.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getCollection, type CollectionEntry } from "astro:content";
import archivo3d from "@repo/catalogo/archivo-3d.json";
import { cartas, leyendaDe, iconoEvidencia, type CartaJuego } from "./catalog";
import { estadosEdicion, oficial, rutaRecursoEdicion, tercera } from "./editions";

const biblia = readFileSync(join(process.cwd(), "..", "fabrica/PERSONAJES.md"), "utf8");
const rasgosPorNombre = new Map(
  biblia
    .split("\n")
    .filter((l) => /^\| \d+ \|/.test(l))
    .map((l) =>
      l
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim()),
    )
    .map(([, nombre, rasgos, paleta]) => [nombre, { rasgos, paleta }]),
);

type Lore = CollectionEntry<"animas">["data"];

export interface Anima {
  id: string;
  numero: number;
  nombre: string;
  identidad: CartaJuego;
  espanto?: CartaJuego;
  evidencias: { nombre: string; icono: string }[];
  leyenda?: string;
  rasgos?: string;
  paleta?: string;
  lore: Lore;
  forma3d?: { id: string; nombre: string };
}

const lore = new Map((await getCollection("animas")).map((entry) => [entry.id, entry.data]));

export const animas: Anima[] = cartas
  .filter((c) => c.tipo === "identidad")
  .map((identidad, i) => {
    const id = identidad.id.replace(/^id_/, "");
    const datos = lore.get(id);
    if (!datos) throw new Error(`Falta el lore de ${id} en src/content/animas/`);
    const forma = archivo3d.formas_verdaderas.find(
      (f) => f.referencia_arte_cartas === identidad.id_arte,
    );
    const biblia = rasgosPorNombre.get(identidad.nombre);
    return {
      id,
      numero: i + 1,
      nombre: identidad.nombre,
      identidad,
      espanto: cartas.find((c) => c.id === `es_${id}`),
      evidencias: (identidad.evidencias ?? []).map((nombre) => ({
        nombre,
        icono: iconoEvidencia(nombre),
      })),
      leyenda: leyendaDe(identidad),
      rasgos: biblia?.rasgos,
      paleta: biblia?.paleta,
      lore: datos,
      forma3d: forma ? { id: forma.id, nombre: forma.nombre } : undefined,
    };
  });

const frentesVigentes = new Map(tercera.cartas.map((carta) => [carta.id, carta]));
export const frenteVigente = (c: CartaJuego) => {
  const frente = frentesVigentes.get(c.id);
  if (!frente) throw new Error(`No hay un frente de edición 03 para ${c.id}`);
  return frente;
};
export const imagenCarta = (c: CartaJuego) => {
  const { id, frente } = frenteVigente(c);
  return rutaRecursoEdicion(oficial, "frentes", id, frente.archivo);
};
export const estadoFrente = (c: CartaJuego) =>
  estadosEdicion[frenteVigente(c).estado as keyof typeof estadosEdicion];
