import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const familias = {
  herramienta: "Herramientas",
  apoyo: "Apoyos",
  reaccion: "Reacciones",
  objeto: "Objetos malditos",
  anima: "Acciones del ánima",
  habilidad: "Habilidades",
  identidad: "Identidades",
  espanto: "Espantos",
  evidencia: "Evidencias",
  rol: "Roles",
  espiritu: "Espíritus",
  marcador: "Marcadores",
  consulta: "Consultas de íconos",
  reglas: "Reglas",
  rasgo: "Rasgos del ánima",
};

export function generarCorredor(repo, destino, avance, pendientes) {
  const leer = (ruta) => JSON.parse(readFileSync(join(repo, ruta), "utf8"));
  const catalogo = leer("fabrica/catalogo_juego.json").cartas;
  const montajes = new Map(
    leer("web/ediciones/03.json")
      .cartas.filter((carta) => carta.tipo === "rasgo")
      .map((carta) => [
        carta.id,
        { ...carta.frente, estado: "Ilustración aprobada, montada en carta" },
      ]),
  );
  const aprobaciones = new Map();
  for (const registro of leer("catalogo/aprobaciones.json").registros) {
    if (registro.estado !== "aprobado") continue;
    for (const objeto of registro.objetos ?? []) {
      if (!objeto.archivo) continue;
      const montaje = registro.alcance === "carta terminada";
      if (!montaje && aprobaciones.get(objeto.id)?.estado === "Carta aprobada") continue;
      aprobaciones.set(objeto.id, {
        ...objeto,
        estado: montaje ? "Carta aprobada" : "Ilustración aprobada",
      });
    }
  }
  const lotes = new Map(
    leer("web/revision/lotes.json").lotes.map(({ lote, ruta }) => [
      lote,
      new Map(leer(ruta).cartas.map((carta) => [carta.id, carta])),
    ]),
  );
  const grupos = new Map(
    Object.entries(familias).map(([tipo, nombre]) => [tipo, { tipo, nombre, cartas: [] }]),
  );
  for (const carta of catalogo) {
    const { id, nombre, tipo, id_arte } = carta;
    if (tipo === "componente" || (tipo === "rasgo" && !montajes.has(id))) continue;
    const voto = avance.estados[id];
    const lotePendiente = avance.rondaPendiente.lote;
    const rondaPendiente = lotes.get(lotePendiente)?.get(id);
    const elegida = lotes.get(voto?.ronda)?.get(id)?.[voto?.opcion];
    const vigente = [
      carta.ilustracion_aprobada,
      ...(id_arte ? [`web/miniaturas/${id_arte}@2x.webp`, `web/miniaturas/${id_arte}.webp`] : []),
    ].find((archivo) => archivo && existsSync(join(repo, archivo)));
    const estadoVigente =
      carta.estado_arte === "aprobado"
        ? "Carta aprobada"
        : carta.estado_arte === "aprobado_sin_marco"
          ? "Ilustración aprobada"
          : "Versión vigente";
    const version =
      montajes.get(id) ??
      aprobaciones.get(id) ??
      (rondaPendiente?.a?.archivo && pendientes.has(id)
        ? { ...rondaPendiente.a, lote: lotePendiente, opcion: "a", estado: "Retoque por revisar" }
        : null) ??
      (elegida?.archivo
        ? {
            ...elegida,
            lote: voto.ronda,
            opcion: voto.opcion,
            estado:
              voto.opcion === "original"
                ? vigente
                  ? estadoVigente
                  : "Original elegido"
                : "Variante elegida",
          }
        : { archivo: vigente, estado: estadoVigente });
    if (!version.archivo) throw new Error(`El corredor no tiene una vista para ${id}.`);
    const archivo = version.archivo.split("?")[0];
    const bytes = readFileSync(join(repo, archivo));
    if (bytes.subarray(0, 7).toString() === "version") throw new Error(`Vista LFS: ${archivo}`);
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    if (version.sha256 && version.sha256 !== sha256)
      throw new Error(`Vista distinta de la registrada: ${archivo}`);
    const miniatura =
      vigente && archivo === vigente && archivo.endsWith("@2x.webp")
        ? archivo.replace("@2x.webp", ".webp")
        : archivo;
    grupos.get(tipo).cartas.push({
      id,
      nombre,
      estado: version.estado,
      archivo,
      miniatura: existsSync(join(repo, miniatura)) ? miniatura : archivo,
      sha256,
      lote: version.lote,
      opcion: version.opcion,
    });
  }
  const secciones = [...grupos.values()].filter((grupo) => grupo.cartas.length);
  writeFileSync(
    destino,
    JSON.stringify(
      {
        version: 1,
        total: secciones.reduce((n, grupo) => n + grupo.cartas.length, 0),
        familias: secciones,
      },
      null,
      2,
    ) + "\n",
  );
}
