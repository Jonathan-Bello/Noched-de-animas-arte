import primera from "../../../web/ediciones/01.json";
import segunda from "../../../web/ediciones/02.json";
import tercera from "../../../web/ediciones/03.json";
import { url } from "./url";

export { primera, segunda, tercera };
export const oficial = "03";
export const catalogoOriginal = "https://media.githubusercontent.com/media/Jonathan-Bello/Noched-de-animas-arte/"
  + `${primera.catalogo.commit}/${primera.catalogo.archivo}`;

export const estadosEdicion = {
  frente_aprobado: "Frente aprobado",
  frente_elegido: "Frente elegido por el autor",
  ilustracion_elegida_montada: "Ilustración elegida, montada en carta",
  frente_por_confirmar: "Versión corregida por confirmar",
  ilustracion_aprobada_montada: "Ilustración aprobada, montada en carta",
  frente_de_mesa_conservado: "Frente conservado de la edición 02",
  provisional_conservado: "Provisional de esta edición",
};

export const frentesAnteriores = new Map(segunda.cartas.map(c => [c.id, c.frente.sha256]));
export const esReedicion = (carta: { id: string; frente: { sha256: string } }) => {
  const anterior = frentesAnteriores.get(carta.id);
  return anterior !== undefined && anterior !== carta.frente.sha256;
};

export const recursoEdicion = (clave: string, lado: "frentes" | "reversos", id: string, archivo: string) =>
  url(`web/ediciones/${clave}/recursos/${lado}/${id}${archivo.slice(archivo.lastIndexOf("."))}`);
