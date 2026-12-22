// Contenido fijo de la página Sistema de diseño. Las reglas de estilo no viven aquí:
// se leen de la skill fabrica-cartas-animas en src/lib/designSystem.ts.
export const DESIGN_SECTIONS = [
  { id: "flujo", name: "De la idea a la carta" },
  { id: "estilo", name: "Punto de estilo" },
  { id: "paleta", name: "Paleta del mazo" },
  { id: "familias", name: "Composición por familia" },
  { id: "referencias", name: "Referencias por familia" },
  { id: "acabado", name: "Sí y no del acabado" },
  { id: "carta", name: "Anatomía y medidas" },
  { id: "texto", name: "Tipografía y redacción" },
  { id: "iconos", name: "Íconos" },
  { id: "interfaz", name: "Interfaz del sitio" },
];

export type WorkflowStep = { title: string; skill: string; text: string };
export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    title: "Diseñar la carta",
    skill: "disenar-carta-animas",
    text: "Mecánica, nombre, texto corto, leyenda, IDs y la escena que se pide al arte. Nada entra al canon sin aprobación de Jonathan.",
  },
  {
    title: "Ilustrar la escena",
    skill: "fabrica-cartas-animas",
    text: "Guion, referencias aprobadas de la misma familia y el punto de estilo. Claude escribe el encargo; la imagen la pinta el generador.",
  },
  {
    title: "Revisar y votar",
    skill: "fabrica-cartas-animas",
    text: "Lectura ciega a 58 × 88 mm y ampliada, comprobaciones automáticas y comparador web para el voto del autor.",
  },
  {
    title: "Aprobar y montar",
    skill: "disenar-carta-animas",
    text: "La aprobación se registra con sus palabras. Después se monta la carta: marco, título, íconos y leyenda.",
  },
];

export type Color = { name: string; hex: string; use?: string; source?: string };
/** Tintas del mazo; source es la carta donde se midió. */
export const DECK_INKS: Color[] = [
  { name: "Petróleo", hex: "#2A5055", source: "ID01", use: "Atmósfera nocturna y marcos fríos" },
  { name: "Crema", hex: "#F1DBAC", source: "I14", use: "Luz, papel y velos" },
  { name: "Cempasúchil", hex: "#EE7129", source: "I14", use: "Flores y acentos" },
  { name: "Ámbar", hex: "#D8954B", source: "I09", use: "La luz cálida de una vela" },
  { name: "Guinda", hex: "#712236", source: "S13", use: "Ornamento, textiles y Espantos" },
  { name: "Morado", hex: "#5E3C53", source: "A09", use: "Tejidos y sombras" },
];

export const TITLE_BANDS: Color[] = [
  { name: "Herramienta", hex: "#031A32" },
  { name: "Apoyo", hex: "#0B3D30" },
  { name: "Reacción", hex: "#1A396A" },
  { name: "Objeto maldito", hex: "#5E4915" },
  { name: "Carta del ánima", hex: "#0C0521" },
  { name: "Habilidad", hex: "#0E062B" },
  { name: "Identidad", hex: "#382605" },
  { name: "Espanto", hex: "#580017" },
  { name: "Evidencia", hex: "#024746" },
  { name: "Reglas y consulta", hex: "#653808" },
];

/** Colores de la interfaz; son los tokens de src/styles/global.css. */
export const INTERFACE_COLORS: Color[] = [
  { name: "Noche", hex: "#171117", use: "Fondo general" },
  { name: "Superficie", hex: "#231922", use: "Paneles y menús" },
  { name: "Crema", hex: "#F7E6C7", use: "Texto principal" },
  { name: "Tenue", hex: "#C3AA93", use: "Metadatos" },
  { name: "Oro", hex: "#EAB870", use: "Enlaces, acciones y foco" },
];

/** Las tres cartas de ejemplo de Espantos en monocromo carmín. */
export const FRIGHT_SAMPLES = ["s01", "s13", "s02"];

export type FinishExample = { id: string; name: string; note: string };
export const FINISH_EXAMPLES: FinishExample[] = [
  {
    id: "e06",
    name: "Marcas en el espejo",
    note: "La huella y el cristal se describen con planos de tinta y tonos intermedios. El estudio anterior se acercaba al cristal fotográfico.",
  },
  {
    id: "o05",
    name: "Espejo de plata",
    note: "El canto conserva volumen. La revisión reduce el brillo cromado y el detalle de joyería.",
  },
  {
    id: "e05",
    name: "Luces parpadeantes",
    note: "La luz marca el recorrido de la mirada. La guía pide reducir la erosión y el microdetalle de techo y piso.",
  },
  {
    id: "id20",
    name: "La Mulata de Córdoba",
    note: "La translucidez conserva expresión, anatomía y pliegues; una superficie plana perdería esos rasgos.",
  },
  {
    id: "o01",
    name: "Radio",
    note: "Los controles se leen por espesor y sombra. La revisión conserva el volumen sin biseles realistas.",
  },
];

export type Definition = { term: string; description: string };
export const FAMILY_RULES: Definition[] = [
  {
    term: "Solo el ánima",
    description:
      "En Identidades y Espantos no aparece nadie más: ni investigadores, ni sus manos, ni testigos. La consecuencia del Espanto se cuenta con el entorno. Se permite lo que pertenece a la leyenda, como el caballo del Charro Negro o la ceiba de Xtabay.",
  },
  {
    term: "Sin naipes",
    description:
      "Robar, descartar o revelar la mano se traduce a un hecho de la casa: papeles que vuelan, objetos movidos, una puerta. Excepciones: los tres espejos, que revelan la mano del ánima, y el Tarot.",
  },
  {
    term: "Propuestas nuevas, no réplicas",
    description:
      "Cada variante cambia el lugar, el instante o el sujeto. El original ya compite en el selector como «Conservar original».",
  },
  {
    term: "El objeto protagoniza",
    description:
      "En herramientas, objetos, apoyos y evidencias, un investigador entra como mucho como una mano identificable por su manga.",
  },
];

export const CARD_MEASURES: Definition[] = [
  { term: "Frente con sangrado", description: "64 × 94 mm · 756 × 1110 px" },
  { term: "Corte", description: "58 × 88 mm · 685 × 1039 px" },
  { term: "Zona segura", description: "52 × 82 mm · 614 × 969 px" },
  { term: "Sangrado y margen interior", description: "3 mm por lado · unos 35 px" },
  { term: "Título / escena / leyenda", description: "103 / 834 / 103 px" },
];

export type CardBack = { id: string; deck: string; motif: string };
export const CARD_BACKS: CardBack[] = [
  { id: "back01", deck: "Investigadores", motif: "Puerta dorada" },
  { id: "back02", deck: "Ánima", motif: "Vela morada" },
  { id: "back03", deck: "Identidades", motif: "Calavera dorada" },
  { id: "back04", deck: "Espantos", motif: "Calavera roja" },
  { id: "back05", deck: "Evidencias", motif: "Lupa" },
];

export const WRITING_RULES: Definition[] = [
  {
    term: "Nombre",
    description:
      "De una a tres palabras en español, con artículo solo si la leyenda lo lleva («La Planchada»). Identidades: «NN · Nombre».",
  },
  {
    term: "Texto corto",
    description:
      "Una frase, en segunda persona o imperativo, con cifras en número: «Todos pierden 3 de cordura».",
  },
  {
    term: "Leyenda",
    description:
      "Primera persona o testigo, en pasado, sensorial y concreta; no explica la regla. Máximo 60 caracteres, dos líneas a 7 pt.",
  },
];

export const INTERFACE_RULES: Definition[] = [
  {
    term: "Tipos de letra",
    description:
      "Serif condensada para títulos, serif para entradas y leyendas, sans del sistema para consulta y controles.",
  },
  {
    term: "Menú único",
    description:
      "El juego, Cartas, Personajes, Ánimas y Sistema de diseño. El Videojuego 3D va aparte porque deriva de las cartas. El taller y la consulta viven en el pie.",
  },
  {
    term: "Índice contextual",
    description: "«En esta página», fijo al costado en escritorio y plegable en móvil.",
  },
  {
    term: "Movimiento",
    description:
      "Transiciones suaves entre páginas; se apagan si el sistema pide reducir movimiento.",
  },
  {
    term: "Estados del arte",
    description:
      "Siempre con texto: concepto, hoja histórica, identidad aprobada o modelo integrado.",
  },
];
