export type ArtNews = {
  /** AAAA-MM-DD */
  date: string;
  text: string;
  /** href relativo al sitio o dirección completa. */
  link?: { label: string; href: string };
};

/** Novedades del Historial de arte, la más reciente primero. */
export const ART_NEWS: ArtNews[] = [
  {
    date: "2026-12-05",
    text: "Se incorpora el archivo visual del juego 3D: personajes, apariencias del ánima y conceptos de formas verdaderas. Fecha de incorporación, no de nueva aprobación.",
    link: { label: "Ver archivo", href: "archivo-3d.html" },
  },
  {
    date: "2026-11-21",
    text: "Se actualizó el contraste del catálogo de iconos y la silueta de la huella de Marcas en el espejo.",
    link: {
      label: "Ver cambio",
      href: "https://github.com/Jonathan-Bello/Noched-de-animas-arte/commit/c195179ca0d1895d820ccf7549f2317500b84cb0",
    },
  },
  { date: "2026-11-20", text: "El Vigía pasa a corrección de parecido." },
  { date: "2026-11-15", text: "Se registran las identidades ilustradas v03 de los roles." },
  { date: "2026-11-14", text: "Se aprueba la selección de cartas base." },
];
