// Votos de un lote de revisión: qué opción se eligió en cada carta y por qué.
// El JSON que exporta lo leen los scripts de la fábrica: no cambiar sus campos.
export type Choice = "a" | "b" | "c" | "d" | "original" | "ninguna";

export interface ReviewOption {
  archivo?: string;
  descripcion?: string;
  etiqueta?: string;
  sha256?: string;
}

export type ReviewCard = {
  id: string;
  pieza?: string;
  nombre: string;
  familia: string;
  /** Hoja con las opciones una junto a otra. */
  miniaturas?: string;
} & Partial<Record<Choice, ReviewOption>>;

export interface ReviewBatch {
  lote: string;
  cartas: ReviewCard[];
  etapa?: string;
  ilustrador?: string;
  guionistas?: Partial<Record<Choice, string>>;
}

interface SavedVote {
  id: string;
  pieza?: string;
  opcion?: Choice;
  sha256?: string;
  porque?: string;
  nota?: string;
}

const LETTERS: Choice[] = ["a", "b", "c", "d"];

export const cardKey = ({ id, pieza }: Pick<ReviewCard, "id" | "pieza">) => pieza || id;

export const optionsOf = (card: ReviewCard) =>
  [...LETTERS, "original" as const].filter(
    (choice) => card[choice]?.archivo || (choice !== "original" && card[choice]?.descripcion),
  );

/** Identifica la imagen votada: si el arte cambia, el voto guardado deja de valer. */
function fingerprint(card: ReviewCard, choice: Choice) {
  if (choice !== "ninguna") return card[choice]?.sha256;
  return LETTERS.filter((letter) => card[letter])
    .map((letter) => `${letter}=${card[letter]!.sha256}`)
    .join(",");
}

export class ReviewVotes {
  readonly votes = new Map<string, Choice>();
  readonly notes = new Map<string, string>();
  readonly reasons = new Map<string, string>();

  constructor(private batch: ReviewBatch) {}

  private get storageKey() {
    return `noche-de-animas/revision/${this.batch.lote}`;
  }

  get isEmpty() {
    return !this.votes.size && !this.notes.size;
  }

  get isComplete() {
    return this.votes.size === this.batch.cartas.length;
  }

  write(map: Map<string, string>, key: string, value: string) {
    if (value.trim()) map.set(key, value);
    else map.delete(key);
  }

  toJson() {
    const { lote, etapa, cartas } = this.batch;
    const identity = ({ id, pieza }: ReviewCard) => ({ id, ...(pieza ? { pieza } : {}) });
    const data = {
      version: 1,
      lote,
      ...(etapa ? { etapa } : {}),
      total: cartas.length,
      completo: this.isComplete,
      elecciones: cartas
        .filter((card) => this.votes.has(cardKey(card)))
        .map((card) => {
          const opcion = this.votes.get(cardKey(card))!;
          const nota = this.notes.get(cardKey(card));
          const porque = opcion === "original" ? this.reasons.get(cardKey(card)) : "";
          return {
            ...identity(card),
            opcion,
            sha256: fingerprint(card, opcion),
            ...(porque ? { porque } : {}),
            ...(nota ? { nota } : {}),
          };
        }),
      notas: cartas
        .filter((card) => this.notes.has(cardKey(card)) && !this.votes.has(cardKey(card)))
        .map((card) => ({ ...identity(card), nota: this.notes.get(cardKey(card)) })),
    };
    return JSON.stringify(data, null, 2);
  }

  /** Agrega lo que trae un JSON exportado. No cambia nada si el archivo no corresponde al lote. */
  merge(json: string) {
    const data = JSON.parse(json);
    if (data.version !== 1 || data.lote !== this.batch.lote || !Array.isArray(data.elecciones)) {
      throw new Error("El archivo pertenece a otro lote.");
    }
    const cards = new Map(this.batch.cartas.map((card) => [cardKey(card), card]));
    const choices: SavedVote[] = data.elecciones;
    const votes = new Map<string, Choice>();

    for (const { id, pieza, opcion, sha256 } of choices) {
      const key = cardKey({ id, pieza });
      const card = cards.get(key);
      const isValid =
        card?.id === id &&
        !votes.has(key) &&
        opcion &&
        (opcion === "ninguna" || optionsOf(card).includes(opcion));
      if (!isValid) throw new Error("Una elección no corresponde a este lote.");
      if (fingerprint(card, opcion) === sha256) votes.set(key, opcion);
    }
    for (const saved of [...((data.notas ?? []) as SavedVote[]), ...choices]) {
      const key = cardKey(saved);
      if (!cards.has(key)) continue;
      if (saved.nota) this.notes.set(key, String(saved.nota));
      if (saved.porque) this.reasons.set(key, String(saved.porque));
    }
    votes.forEach((choice, key) => this.votes.set(key, choice));
  }

  save() {
    localStorage.setItem(this.storageKey, this.toJson());
  }

  restore() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) this.merge(saved);
  }
}
