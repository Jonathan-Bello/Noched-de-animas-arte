import archivo from "../../../catalogo/archivo-3d.json";
import canon from "../../../catalogo/canon.cartas.json";
import aprobaciones from "../../../catalogo/aprobaciones.json";
import roles from "../../../catalogo/ilustraciones_roles_aprobadas.json";
import leyendas from "../data/leyendas.json";
import { url } from "./url";

export const wiki = {
  inicio: "index.html",
  personaje: "personajes/alex.html",
  anima: "bestiario/la-llorona.html",
  diseno: "guia-editorial.html",
} as const;

export const rutasWiki = [
  [wiki.inicio, "Inicio"],
  [wiki.personaje, "Personajes"],
  [wiki.anima, "Bestiario"],
  ["juego.html", "Juegos"],
  ["archivo-3d.html", "Archivo 3D"],
  [wiki.diseno, "Diseño"],
  ["iconos/cartas/sistema-vigente.html", "Íconos"],
] as const;

export const alex = archivo.personajes.filter((persona) => persona.persona === "alex");
export const llorona = archivo.formas_verdaderas.find((forma) => forma.id === "llorona")!;
export const cartaLlorona = canon.base.cartas.find((carta) => carta.id === llorona.referencia_arte_cartas)!;
export const leyendaLlorona = leyendas.por_id_arte.id01;
export const arteRoles = roles;
export const biblioteca = archivo;

interface Evento {
  id: string;
  fecha: string | null;
  tipo: "propuesta" | "corrección" | "aprobación" | "integración" | "publicación";
  piezas: string[];
  titulo: string;
  version: string;
  alcance: string;
  evidencia: { titulo: string; href: string };
}

const aprobacionCarta = aprobaciones.registros.find((evento) => evento.id === cartaLlorona.aprobacion)!;

// Los acontecimientos describen hechos por alcance. El estado de una pieza viene de su catálogo.
export const eventos: Evento[] = [
  {
    id: "archivo-3d-incorporado",
    fecha: archivo.incorporado,
    tipo: "publicación",
    piezas: ["archivo-3d", ...alex.map((pieza) => pieza.id), llorona.id],
    titulo: "Incorporación del archivo 3D",
    version: `Archivo v${archivo.version}`,
    alcance: `${archivo.personajes.length} fichas del elenco, ${archivo.apariencias.length} apariencias y ${archivo.formas_verdaderas.length} conceptos de formas verdaderas.`,
    evidencia: { titulo: "Consultar la biblioteca 3D", href: url("archivo-3d.html") },
  },
  {
    id: aprobacionCarta.id,
    fecha: aprobacionCarta.fecha,
    tipo: "aprobación",
    piezas: [llorona.id, cartaLlorona.id],
    titulo: "Arte base del juego de cartas",
    version: canon.version,
    alcance: "Aprobación de la base de cartas que incluye el frente de La Llorona (ID01).",
    evidencia: { titulo: "Consultar el canon de cartas", href: url("catalogo/canon.cartas.json") },
  },
];

