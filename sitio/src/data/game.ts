// Resumen del reglamento v7 para la página «El juego». Si cambian las reglas, se corrige aquí.
export type GameStep = {
  /** Id de la carta que ilustra el paso. */
  card: string;
  title: string;
  text: string;
};

export const GAME_STEPS: GameStep[] = [
  {
    card: "id_llorona",
    title: "El ánima elige en secreto",
    text: "Al empezar, el ánima toma una identidad y la guarda boca abajo. Cada una de las 21 ánimas deja 3 de las 7 evidencias.",
  },
  {
    card: "alba",
    title: "Empieza la noche",
    text: "Cada investigador tiene 10 de cordura. El Alba va debajo del mazo de investigadores: cuando solo queda ella, la noche termina.",
  },
  {
    card: "t0",
    title: "Investigar",
    text: "En su turno, un investigador juega una herramienta: paga 1 de cordura y tira el dado. Con 4 o más detecta, y el ánima dice si tiene esa evidencia.",
  },
  {
    card: "ev0",
    title: "Confirmar una evidencia",
    text: "Cuando una herramienta confirma una evidencia, el ánima entrega su carta. Las pistas de las habilidades no cuentan: pueden ser falsas.",
  },
  {
    card: "caceria",
    title: "El ánima asusta y caza",
    text: "Después de cada investigador, el ánima juega una carta: quita cordura, bloquea o caza. Con 4 de cordura o menos, un investigador puede ser cazado.",
  },
  {
    card: "ros",
    title: "Defenderse",
    text: "Rosario, Esconderse y otras reacciones detienen un ataque. Quien muere no sale del juego: sigue como espíritu, sin hablar.",
  },
  {
    card: "es_llorona",
    title: "El Espanto",
    text: "Una vez por partida, cuando los investigadores ya pueden acusar, el ánima desata su Espanto: el ataque propio de esa ánima.",
  },
  {
    card: "id_nahual",
    title: "Acusar o llegar al Alba",
    text: "Con 2 evidencias confirmadas se puede acusar. Acertar gana; fallar le da la victoria al ánima. Al Alba queda una acusación final con 1 sola evidencia.",
  },
];

export type GameMode = { title: string; text: string };

export const GAME_MODES: GameMode[] = [
  {
    title: "En equipo",
    text: "Un ánima contra 2 a 4 investigadores, que ganan o pierden juntos. Con 3 o 4 investigadores, el ánima esconde además un rasgo secreto que se deduce por lo que ocurre en la mesa.",
  },
  {
    title: "Duelo",
    text: "Un ánima contra un solo investigador. El ánima juega con 3 cartas en la mano y el investigador repone la suya hasta 4.",
  },
];
