// Personajes de la wiki: investigadores y roles.
// Fuente de verdad de rasgos y vestuario: fabrica/PERSONAJES.md (la misma biblia que usan las skills de arte).
// Poderes: catálogo del juego. Ilustraciones de rol: catalogo/ilustraciones_roles_aprobadas.json.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import rolesAprobados from "@repo/catalogo/ilustraciones_roles_aprobadas.json";
import archivo3d from "@repo/catalogo/archivo-3d.json";
import { slugify } from "@utils/text";
import { cartas } from "./catalog";
import aparicionesRegistradas from "@repo/catalogo/apariciones-edicion-03.json";
import { oficial, rutaRecursoEdicion, tercera } from "./editions";

const REPO = join(process.cwd(), "..");
const biblia = readFileSync(join(REPO, "fabrica/PERSONAJES.md"), "utf8");

/** Lee la tabla Markdown cuya primera columna de cabecera es `primera`. */
const tabla = (primera: string): string[][] => {
  const lineas = biblia.split("\n");
  const inicio = lineas.findIndex((l) => l.startsWith(`| ${primera} |`));
  if (inicio < 0) throw new Error(`PERSONAJES.md: falta la tabla «${primera}»`);
  const filas: string[][] = [];
  for (const l of lineas.slice(inicio + 2)) {
    if (!l.startsWith("|")) break;
    filas.push(
      l
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim()),
    );
  }
  return filas;
};
const limpio = (s: string) => s.replace(/\*\*/g, "").trim();

const frentes = new Map(tercera.cartas.map((c) => [c.id, c]));
export interface Aparicion {
  nombre: string;
  nota: string;
  imagen: string;
}
type InvestigadorId = keyof typeof aparicionesRegistradas.investigadores;
const apariciones = (id: InvestigadorId): Aparicion[] =>
  aparicionesRegistradas.investigadores[id].flatMap((a) => {
    const carta = frentes.get(a.id);
    if (!carta) throw new Error(`Aparición con carta desconocida: ${id} / ${a.id}`);
    if (carta.frente.sha256 !== a.sha256) return [];
    return [
      {
        nombre: carta.nombre,
        nota: a.nota,
        imagen: rutaRecursoEdicion(oficial, "frentes", carta.id, carta.frente.archivo),
      },
    ];
  });

const ficha3d = (id: string) => archivo3d.personajes.find((p) => p.id === id);

export interface Investigador {
  id: string;
  nombre: string;
  rasgos: string;
  vestuario: string;
  objetos: string;
  apariciones: Aparicion[];
  retrato: string;
  espiritu: string;
  en3d?: string;
  protagonista: boolean;
  concepto?: { vista: string; ancho: number; alto: number; silueta: string; rasgos: string };
}
const ID_INVESTIGADOR: Record<string, InvestigadorId> = {
  Inés: "ines",
  Rafael: "rafael",
  Tomás: "tomas",
  Amalia: "amalia",
  "Padre Mateo": "mateo",
};

export const investigadores: Investigador[] = tabla("Investigador").map(
  ([n, rasgos, vestuario, objetos]) => {
    const nombre = limpio(n);
    const id = ID_INVESTIGADOR[nombre];
    if (!id) throw new Error(`Investigador sin id: ${nombre}`);
    const referencia = ficha3d(id);
    return {
      id,
      nombre,
      rasgos: limpio(rasgos),
      vestuario: limpio(vestuario),
      objetos: limpio(objetos),
      apariciones: apariciones(id),
      protagonista: id === "ines" || id === "rafael",
      concepto: referencia && {
        ...referencia.concepto,
        silueta: referencia.silueta,
        rasgos: referencia.rasgos,
      },
      retrato: `web/mesa/arte/inv_${id}.webp`,
      espiritu: `web/mesa/arte/inv_${id}_espiritu.webp`,
      en3d: ficha3d(id) ? `archivo-3d.html#ficha-${id}` : undefined,
    };
  },
);

export type Emblema = "mano" | "ojo" | "corazon" | "escudo";
export interface Rol {
  id: string;
  nombre: string;
  persona: string;
  emblema: Emblema;
  rasgos: string;
  vestuario: string;
  poder?: string;
  ilustracion: string;
  vista: string;
  escena: string;
  estado: string;
  en3d?: string;
}
const EMBLEMA: Record<string, Emblema> = {
  Mano: "mano",
  Ojo: "ojo",
  Corazón: "corazon",
  Escudo: "escudo",
};

export const roles: Rol[] = tabla("Rol").map(([n, persona, emblema, rasgos, vestuario]) => {
  const nombre = limpio(n);
  const id = slugify(nombre.replace(/^(El|La)\s+/, ""));
  const arte = (
    rolesAprobados as Record<
      string,
      { ilustracion: string; vista: string; descripcion: string; estado_arte: string }
    >
  )[`rol_${id}`];
  if (!arte) throw new Error(`Rol sin ilustración aprobada: ${id}`);
  return {
    id,
    nombre,
    persona: limpio(persona),
    emblema: EMBLEMA[limpio(emblema)],
    rasgos: limpio(rasgos),
    vestuario: limpio(vestuario),
    poder: cartas.find((c) => c.id === `rol_${id}`)?.uso,
    ilustracion: arte.ilustracion,
    vista: arte.vista,
    escena: arte.descripcion,
    estado: arte.estado_arte,
    en3d: ficha3d(id) ? `archivo-3d.html#ficha-${id}` : undefined,
  };
});

export const espiritus = cartas.filter((c) => c.tipo === "espiritu");
export const emblemaImagen = (e: Emblema) => `web/mesa/iconos/familia_${e}.webp`;
export const EMBLEMA_TEXTO: Record<Emblema, string> = {
  mano: "Mano",
  ojo: "Ojo",
  corazon: "Corazón",
  escudo: "Escudo",
};
/** Notas de la biblia sobre cómo distinguir a los investigadores (párrafo «Cómo se distinguen»). */
export const distincion =
  biblia.match(/\*\*Cómo se distinguen de un vistazo:\*\*\s*(.*)/)?.[1] ?? "";
