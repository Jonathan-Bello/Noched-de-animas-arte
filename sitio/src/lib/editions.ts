import primera from "@repo/web/ediciones/01.json";
import segunda from "@repo/web/ediciones/02.json";
import tercera from "@repo/web/ediciones/03.json";
import { url } from "@utils/url";

export { primera, segunda, tercera };
export const oficial = "03";
const archivoHistorico = (fuente: { commit: string; archivo: string }) =>
  `https://media.githubusercontent.com/media/Jonathan-Bello/Noched-de-animas-arte/${fuente.commit}/${fuente.archivo}`;
export const catalogoOriginal = archivoHistorico(primera.impresion);
export const catalogoVisualHistorico = archivoHistorico(primera.catalogo);
export const tituloEdicionActual =
  tercera.estado_editorial === "en_revision" ? "En revisión" : "Edición oficial";

export const esFrenteOficial = (clave: string, estado: string) =>
  clave === oficial &&
  (["frente_aprobado", "ilustracion_aprobada_montada"].includes(estado) ||
    (tercera.estado_editorial === "oficial" && estado === "frente_de_mesa_conservado"));

export interface VistaImpresion {
  archivo: string;
  columna: number;
  fila: number;
}
export const posicionVista = (vista: VistaImpresion) =>
  `background-image:url(${url(vista.archivo)});background-position:${(vista.columna * 100) / 3}% ${(vista.fila * 100) / 3}%`;

export const estadosEdicion = {
  frente_aprobado: "Frente aprobado",
  frente_elegido: "Frente elegido por el autor",
  ilustracion_elegida_montada: "Ilustración elegida, montada en carta",
  frente_por_confirmar: "Versión corregida por confirmar",
  ilustracion_aprobada_montada: "Ilustración aprobada, montada en carta",
  frente_de_mesa_conservado: "Frente conservado de la edición 02",
  provisional_conservado: "Provisional de esta edición",
};

export const frentesAnteriores = new Map(segunda.cartas.map((c) => [c.id, c.frente.sha256]));
export const esReedicion = (carta: { id: string; frente: { sha256: string } }) => {
  const anterior = frentesAnteriores.get(carta.id);
  return anterior !== undefined && anterior !== carta.frente.sha256;
};

type LadoEdicion = "frentes" | "reversos";

export const rutaRecursoEdicion = (clave: string, lado: LadoEdicion, id: string, archivo: string) =>
  `web/ediciones/${clave}/recursos/${lado}/${id}${archivo.slice(archivo.lastIndexOf("."))}`;

export const recursoEdicion = (clave: string, lado: LadoEdicion, id: string, archivo: string) =>
  url(rutaRecursoEdicion(clave, lado, id, archivo));

/** Ediciones con frentes propios en web/ediciones/. */
export type Edicion = typeof segunda | typeof tercera;
