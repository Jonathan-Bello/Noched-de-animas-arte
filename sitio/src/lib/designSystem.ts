/**
 * Sistema de diseño: lee las reglas de estilo de la skill fabrica-cartas-animas
 * para que la página no repita (ni contradiga) lo que la skill exige.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import puntoDeEstilo from "@repo/guias/punto-de-estilo.json";
import { REPOSITORY } from "@data/navigation";

const REPO = join(process.cwd(), "..");
const SKILL = join(REPO, ".agents/skills/fabrica-cartas-animas/referencias");
const leer = (archivo: string) => readFileSync(join(SKILL, archivo), "utf8");

/** Texto de markdown en línea a HTML mínimo (negritas, cursivas, código). */
export const enLinea = (texto: string) =>
  texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");

/** Filas de la primera tabla de markdown dentro de la sección que empieza en `titulo`. */
function tabla(md: string, titulo: string): string[][] {
  const desde = md.indexOf(titulo);
  if (desde < 0) throw new Error(`No encuentro «${titulo}» en la skill`);
  const resto = md.slice(desde + titulo.length);
  const fin = resto.search(/\n## /);
  const seccion = fin < 0 ? resto : resto.slice(0, fin);
  const filas = seccion.split("\n").filter((l) => l.startsWith("|"));
  return filas.slice(2).map((l) =>
    l
      .slice(1, -1)
      .split("|")
      .map((c) => c.trim()),
  );
}

const estilo = leer("estilo-simple.md");
const familias = leer("familias.md");

/** Los siete límites del punto de estilo: [límite, en el punto, demasiado realista, demasiado plano]. */
export const limites = tabla(estilo, "## Qué tienen las cartas aprobadas");
if (limites.length !== 7) throw new Error(`Esperaba 7 límites de estilo y hay ${limites.length}`);

/** Composición elegida por familia en estilo-01: [familia, composición, lo que dijo Jonathan]. */
export const composiciones = tabla(familias, "## Lo que eligió estilo-01");

/** Párrafo que se pega en cada encargo al ilustrador. */
export const parrafoEstilo =
  (estilo.match(/## Párrafo para el prompt[^\n]*\n+```text\n([\s\S]*?)```/) ?? [])[1]?.trim() ?? "";

/** Cartas de punto de estilo: cada encargo adjunta las de su familia. */
export const styleCards = puntoDeEstilo.referencias;
/** Una de cada una de las tres primeras familias, para el encabezado. */
export const bannerCards = styleCards
  .filter(
    (card, index) => styleCards.findIndex(({ familia }) => familia === card.familia) === index,
  )
  .slice(0, 3);

/** Carpeta de la skill en GitHub, para citar la fuente de cada regla. */
export const SKILL_URL = `${REPOSITORY}/blob/main/.agents/skills/fabrica-cartas-animas`;
