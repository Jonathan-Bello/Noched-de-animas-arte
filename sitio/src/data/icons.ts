// Los cinco grupos de pictogramas y sus pares de fondo y tinta.
export type IconGroup = {
  /** Nombre del grupo en iconos/cartas/manifest.json. */
  key: string;
  id: string;
  name: string;
  background: string;
  ink: string;
  /** Pictograma que representa al grupo. */
  sample: string;
  intro: string;
};

export const ICON_GROUPS: IconGroup[] = [
  {
    key: "Evidencia",
    id: "evidencias",
    name: "Evidencias",
    background: "#DCEDE9",
    ink: "#0F4A4A",
    sample: "bajo-cero",
    intro:
      "El vocabulario del misterio, y los únicos con color propio. El mismo símbolo aparece en cuatro lugares: la herramienta que la busca, la carta de evidencia, las identidades del ánima y el bloc de deducción.",
  },
  {
    key: "Peligro",
    id: "peligro",
    name: "Peligro",
    background: "#F3D9DC",
    ink: "#7A1322",
    sample: "caceria",
    intro:
      "Rojos. Son los únicos que anuncian muerte, así que tienen la silueta más agresiva del juego y no se parecen a nada más.",
  },
  {
    key: "Protección",
    id: "proteccion",
    name: "Protección",
    background: "#DCE2F3",
    ink: "#22305C",
    sample: "protegido",
    intro:
      "Azules. Todo lo que salva o estorba al ánima parte del escudo, para que se lean como una familia.",
  },
  {
    key: "Cartas y cordura",
    id: "cartas-y-cordura",
    name: "Cartas y cordura",
    background: "#F0E4CB",
    ink: "#5E4312",
    sample: "pierdes-cordura",
    intro: "Dorados. Lo que se gana, se pierde, se roba o se descarta.",
  },
  {
    key: "Objetivos y momentos",
    id: "objetivos-y-momentos",
    name: "Objetivos y momentos",
    background: "#E6DCF2",
    ink: "#3A2550",
    sample: "ronda",
    intro: "Morados. A quién le pasa y cuándo pasa.",
  },
];

export type IconRule = { title: string; text: string };
export const ICON_RULES: IconRule[] = [
  {
    title: "Cómo se dibujan",
    text: "Silueta llena, no línea. En papel, a 5 mm, una línea de medio punto se cierra con la tinta o desaparece con el corte; una mancha sólida siempre se ve. Retícula de 24 × 24, sin contornos, y los detalles internos se <b>calan</b>, es decir, se recortan en el relleno para que se vea el color de la carta a través de ellos: los ojos de la calavera, el más y el menos del corazón, las caras del dado. Esquinas suavizadas y un grosor mínimo de 1,8 en cualquier parte del dibujo, hueco o lleno.",
  },
  {
    title: "Negar",
    text: "Una diagonal de abajo-izquierda a arriba-derecha sobre un ícono significa «esto no sirve», y lleva un reborde del color de la carta para despegarse de la silueta que tacha. Se tacha <b>el ícono concreto</b>, nunca el escudo genérico: el Rosario tachado es «el Rosario no sirve», el copal tachado es «el Copal no sirve».",
  },
  {
    title: "Un ícono por acción, cinco por carta",
    text: "Si una idea necesita dos íconos para entenderse, es que falta un ícono propio para ella y hay que dibujarlo. Ninguna carta pasa de cinco íconos en su banda; si no caben, la carta hace demasiadas cosas y el problema es de reglas, no de diseño.",
  },
  {
    title: "Espaciado",
    text: "Entre ícono y cifra, medio ancho de ícono; entre dos íconos de la misma acción, un ancho completo; entre dos acciones, el punto medio con un ancho a cada lado. La banda va centrada y con 2 mm de aire arriba y abajo.",
  },
  {
    title: "Las cifras",
    text: "Van pegadas a la derecha del ícono, a la misma altura, nunca dentro del dibujo: <b>1</b> para cantidades, <b>4+</b> para «4 o más» en el dado, <b>4−</b> para «4 o menos» de cordura.",
  },
  {
    title: "El orden de lectura",
    text: "Izquierda a derecha, como una frase: a quién le pasa, qué cuesta, qué se tira, qué resulta. El punto medio separa los momentos.",
  },
];
