// Fichas del buscador de cartas: frentes y reversos de las ediciones 02 y 03.
import { retiradas, TIPOS } from "./catalog";
import {
  esReedicion,
  estadosEdicion,
  oficial,
  recursoEdicion,
  segunda,
  tercera,
  tituloEdicionActual,
} from "./editions";

export type EstadoEdicion = keyof typeof estadosEdicion;

export interface FichaCarta {
  edicion: string;
  id: string;
  nombre: string;
  tipo: string;
  estado?: EstadoEdicion;
  reedicion: boolean;
  retirada: boolean;
  imagen: string;
  imagenReverso?: string;
  revision?: { nota: string; opciones?: { archivo: string; lote: string; opcion: string }[] };
  seleccion?: { lote: string; opcion: string };
  nota?: string;
  datos: { nombre: string; valor: string }[];
}

type CartaEdicion = (typeof segunda.cartas)[number] &
  Pick<FichaCarta, "revision" | "seleccion" | "nota"> & {
    estado?: EstadoEdicion;
    evidencia?: string;
    evidencias?: string[];
  };

export const edicionesConsultables = [
  { clave: oficial, titulo: tituloEdicionActual, datos: tercera },
  { clave: "02", titulo: segunda.titulo, datos: segunda },
];

const idsRetirados = new Set(retiradas.map(({ id }) => id));

export const fichas: FichaCarta[] = edicionesConsultables.flatMap(({ clave, datos }) => {
  const reversos = new Map(
    datos.reversos.map(({ id, nombre, arte }) => [
      id,
      { id, nombre, imagen: recursoEdicion(clave, "reversos", id, arte.archivo) },
    ]),
  );
  const frentes = (datos.cartas as unknown as CartaEdicion[]).map((carta): FichaCarta => {
    const reverso = reversos.get(carta.reverso);
    // Las identidades y los Espantos revelan información de juego.
    const secreta = carta.tipo === "identidad" || carta.tipo === "espanto";
    return {
      edicion: clave,
      id: carta.id,
      nombre: carta.nombre,
      tipo: carta.tipo,
      estado: carta.estado,
      reedicion: clave === oficial && esReedicion(carta),
      retirada: idsRetirados.has(carta.id),
      imagen: recursoEdicion(clave, "frentes", carta.id, carta.frente.archivo),
      imagenReverso: reverso?.imagen,
      revision: carta.revision,
      seleccion: carta.seleccion,
      nota: carta.nota,
      datos: [
        { nombre: "Qué hace", valor: secreta ? "" : carta.uso },
        {
          nombre: "Evidencias",
          valor: secreta ? "" : (carta.evidencias?.join(", ") ?? carta.evidencia ?? ""),
        },
        { nombre: "Copias", valor: String(carta.cantidad) },
        { nombre: "Reverso", valor: reverso?.nombre ?? "" },
        { nombre: "Mazo", valor: carta.mazo },
        { nombre: "Expansión", valor: carta.expansion === "base" ? "" : carta.expansion },
        { nombre: "Id del juego", valor: carta.id },
      ].filter(({ valor }) => valor),
    };
  });
  return [
    ...frentes,
    ...[...reversos.values()].map(({ id, nombre, imagen }): FichaCarta => ({
      edicion: clave,
      id,
      nombre: `Reverso · ${nombre}`,
      tipo: "reverso",
      reedicion: false,
      retirada: idsRetirados.has(id),
      imagen,
      datos: [{ nombre: "Id del reverso", valor: id }],
    })),
  ];
});

export const categorias = [
  ...TIPOS.filter(({ id }) => fichas.some(({ tipo }) => tipo === id)),
  { id: "reverso", nombre: "Reversos" },
];
export const nombreCategoria = (tipo: string) =>
  categorias.find(({ id }) => id === tipo)?.nombre ?? tipo;
