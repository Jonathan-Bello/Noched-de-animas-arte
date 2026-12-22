export type NavSection =
  "inicio" | "juego" | "cartas" | "personajes" | "animas" | "diseno" | "3d" | "taller";

export type NavLink = {
  path: string;
  label: string;
  /** Sección que marca este enlace como actual. */
  section?: NavSection;
};

export const REPOSITORY = "https://github.com/Jonathan-Bello/Noched-de-animas-arte";

/** Menú del header. */
export const MAIN_LINKS: NavLink[] = [
  { path: "juego.html", label: "El juego", section: "juego" },
  { path: "cartas.html", label: "Cartas", section: "cartas" },
  { path: "personajes.html", label: "Personajes", section: "personajes" },
  { path: "animas.html", label: "Ánimas", section: "animas" },
  { path: "sistema-de-diseno.html", label: "Sistema de diseño", section: "diseno" },
];

/** El videojuego 3D se deriva de las cartas: va aparte en el menú. */
export const GAME_3D_LINK: NavLink = {
  path: "archivo-3d.html",
  label: "Videojuego 3D",
  section: "3d",
};

/** Trabajo interno del arte. Solo se enlaza desde el footer. */
export const WORKSHOP_LINKS: NavLink[] = [
  { path: "produccion.html", label: "Producción" },
  { path: "revision.html", label: "Revisión de arte" },
  { path: "aprobados.html", label: "Aprobaciones" },
  { path: "galeria.html", label: "Historial de arte" },
  { path: "ediciones.html", label: "Ediciones de la baraja" },
  { path: "colaborar.html", label: "Cómo colaborar" },
  { path: "descargas.html", label: "Descargas" },
];

export const REFERENCE_LINKS: NavLink[] = [
  { path: "herramientas.html", label: "Herramientas" },
  { path: "iconos/cartas/sistema-vigente.html", label: "Íconos de las cartas" },
];
