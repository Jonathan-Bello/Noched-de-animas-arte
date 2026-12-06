/** Ruta dentro del sitio, respetando la base de GitHub Pages (/Noched-de-animas-arte/). */
export const url = (ruta = "") => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}/${ruta.replace(/^\.?\//, "")}`;
};

/**
 * Menú único del sitio. Todas las páginas (Astro y heredadas) muestran este menú:
 * las heredadas lo reciben al empaquetar (scripts/marco.mjs).
 * `seccion` agrupa las páginas que marcan el mismo enlace como actual.
 */
export const NAVEGACION = [
  { seccion: "juego", ruta: "juego.html", texto: "El juego" },
  { seccion: "cartas", ruta: "cartas.html", texto: "Cartas" },
  { seccion: "personajes", ruta: "personajes.html", texto: "Personajes" },
  { seccion: "animas", ruta: "animas.html", texto: "Ánimas" },
  { seccion: "diseno", ruta: "sistema-de-diseno.html", texto: "Sistema de diseño" },
] as const;

/** El videojuego 3D es una obra derivada de las cartas: va aparte del menú de la wiki. */
export const VIDEOJUEGO_3D = { seccion: "3d", ruta: "archivo-3d.html", texto: "Videojuego 3D" } as const;

/** Taller: trabajo interno del arte. Solo se enlaza desde el pie de página. */
export const TALLER = [
  { ruta: "produccion.html", texto: "Producción" },
  { ruta: "revision.html", texto: "Revisión de arte" },
  { ruta: "aprobados.html", texto: "Aprobaciones" },
  { ruta: "galeria.html", texto: "Historial de arte" },
  { ruta: "ediciones.html", texto: "Ediciones de la baraja" },
  { ruta: "colaborar.html", texto: "Cómo colaborar" },
  { ruta: "descargas.html", texto: "Descargas" },
] as const;

export const CONSULTA = [
  { ruta: "herramientas.html", texto: "Herramientas" },
  { ruta: "iconos/cartas/sistema-vigente.html", texto: "Íconos de las cartas" },
  { ruta: "guia-editorial.html", texto: "Guía editorial" },
] as const;

export type Seccion = (typeof NAVEGACION)[number]["seccion"] | typeof VIDEOJUEGO_3D.seccion | "inicio" | "taller";

export const REPOSITORIO = "https://github.com/Jonathan-Bello/Noched-de-animas-arte";
