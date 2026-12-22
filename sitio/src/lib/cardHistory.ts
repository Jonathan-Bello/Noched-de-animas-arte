import indice from "@repo/web/revision/lotes.json";
import aprobaciones from "@repo/catalogo/aprobaciones.json";
import {
  catalogoOriginal,
  esFrenteOficial,
  oficial,
  primera,
  recursoEdicion,
  segunda,
  tercera,
} from "./editions";
import { url } from "@utils/url";

interface Recurso {
  archivo: string;
  sha256?: string;
  etiqueta?: string;
  hoja?: string;
  maestro?: string;
}

type Opcion = "a" | "b" | "c" | "d" | "original";
type CartaLote = { id: string; estudios?: Recurso[] } & Partial<Record<Opcion, Recurso>>;
type Lote = { cartas: CartaLote[] };

interface RegistroArte {
  estado: string;
  alcance?: string;
  fecha?: string;
  fecha_registro?: string;
  objetos?: { id: string; sha256?: string }[];
}

interface Decision extends Recurso {
  id: string;
  estado: string;
  nota?: string;
}

const lotes = import.meta.glob<Lote>("../../../web/revision/*/lote.json", {
  eager: true,
  import: "default",
});
const historial = import.meta.glob<{ cartas?: Decision[] }>(
  "../../../historial/*/retoques-*.json",
  {
    eager: true,
    import: "default",
  },
);

const claveArte = (id: string, hash?: string) => (hash ? `${id}:${hash}` : undefined);
const decisiones = new Map<string | undefined, Decision>();
for (const archivo of Object.values(historial)) {
  for (const carta of archivo.cartas ?? []) {
    if (carta.sha256) decisiones.set(claveArte(carta.id, carta.sha256), carta);
  }
}
const aprobadas = new Map<string | undefined, RegistroArte>();
for (const registro of aprobaciones.registros as RegistroArte[]) {
  if (registro.estado !== "aprobado") continue;
  for (const objeto of registro.objetos ?? []) {
    if (objeto.sha256) aprobadas.set(claveArte(objeto.id, objeto.sha256), registro);
  }
}

interface Variante {
  archivo: string;
  nombre: string;
  lote: string;
  estado: string;
  fecha?: string;
  nota?: string;
  hoja?: string;
  maestro?: string;
}

const variantes = new Map<string, Map<string, Variante>>();
const opciones: Opcion[] = ["original", "a", "b", "c", "d"];
for (const entrada of [...indice.lotes].reverse()) {
  const lote = lotes[`../../../${entrada.ruta}`];
  for (const carta of lote?.cartas ?? []) {
    let artes = variantes.get(carta.id);
    if (!artes) variantes.set(carta.id, (artes = new Map()));
    const recursos = [
      ...(carta.estudios ?? []).map((recurso) => ({ opcion: "estudio" as const, recurso })),
      ...opciones.map((opcion) => ({ opcion, recurso: carta[opcion] })),
    ];
    for (const { opcion, recurso } of recursos) {
      if (!recurso?.archivo?.startsWith("web/")) continue;
      const clave = recurso.sha256 || recurso.archivo.split("?")[0];
      const identificador = claveArte(carta.id, recurso.sha256);
      const aprobacion = aprobadas.get(identificador);
      const decision = decisiones.get(identificador);
      if (artes.has(clave)) continue;
      const estado = aprobacion
        ? aprobacion.alcance?.includes("carta")
          ? "Frente aprobado"
          : "Ilustración aprobada"
        : decision?.estado === "referencia_historica"
          ? "Referencia histórica"
          : decision?.estado === "requiere_rediseño"
            ? "Prueba replanteada"
            : opcion === "estudio"
              ? "Estudio"
              : opcion === "original"
                ? "Base de comparación"
                : "Propuesta";
      artes.set(clave, {
        archivo: url(recurso.archivo),
        nombre:
          recurso.etiqueta ||
          (opcion === "original" ? "Original" : `Opción ${opcion.toUpperCase()}`),
        lote: entrada.lote,
        estado,
        fecha: aprobacion?.fecha_registro ?? aprobacion?.fecha,
        nota: decision?.nota,
        hoja: recurso.hoja && url(recurso.hoja),
        maestro: recurso.maestro && url(recurso.maestro),
      });
    }
  }
}

const edicion01 = new Map(primera.cartas.map((carta) => [carta.id, carta]));
const edicion02 = new Map(segunda.cartas.map((carta) => [carta.id, carta]));
const edicion03 = new Map(tercera.cartas.map((carta) => [carta.id, carta]));

export const cartasConHistorial = new Map(
  [...primera.cartas, ...segunda.cartas, ...tercera.cartas].map((carta) => [
    carta.id,
    carta.nombre,
  ]),
);
export const rutaHistorial = (id: string) => url(`cartas/${encodeURIComponent(id)}.html`);

export function historialCarta(id: string) {
  const primeraTirada = edicion01.get(id);
  const ediciones = [
    { clave: "02", carta: edicion02.get(id) },
    { clave: oficial, carta: edicion03.get(id) },
  ].flatMap(({ clave, carta }) =>
    carta
      ? [
          {
            clave,
            nombre: carta.nombre,
            archivo: recursoEdicion(clave, "frentes", id, carta.frente.archivo),
            frenteOficial: "estado" in carta && esFrenteOficial(clave, carta.estado),
          },
        ]
      : [],
  );

  return {
    primera: primeraTirada && {
      nombre: primeraTirada.nombre,
      vista: primeraTirada.vista,
      archivo: `${catalogoOriginal}#page=${primeraTirada.pagina}`,
    },
    ediciones,
    variantes: [...(variantes.get(id)?.values() ?? [])],
  };
}
