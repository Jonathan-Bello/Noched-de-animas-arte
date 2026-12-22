import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { generarCorredor } from "./corredor.mjs";

export function generarAvanceRevision(repo, destino) {
  const leer = (ruta) => JSON.parse(readFileSync(join(repo, ruta), "utf8"));
  const catalogo = leer("fabrica/catalogo_juego.json").cartas;
  const frentesAprobados = new Set(
    leer("catalogo/aprobaciones.json")
      .registros.filter(
        (registro) => registro.estado === "aprobado" && registro.alcance === "carta terminada",
      )
      .flatMap((registro) => (registro.objetos ?? []).map((objeto) => objeto.id)),
  );
  const indice = leer("web/revision/lotes.json").lotes;
  const registrados = leer("fabrica/seleccion-visual.json").cartas;
  const entregas = leer("fabrica/tirajes/revision-editorial.json");
  const lotes = new Map(indice.map((lote) => [lote.lote, leer(lote.ruta).cartas]));
  const votos = new Map();
  const propuestas = new Set();
  for (const cartas of lotes.values()) {
    for (const c of cartas) {
      if ("abcd".split("").some((op) => c[op]?.archivo)) propuestas.add(c.id);
    }
  }

  function registrar(lote, voto, opcion) {
    const carta = lotes.get(lote)?.find((c) => (c.pieza || c.id) === (voto.pieza || voto.id));
    if (!carta || !voto.sha256 || !propuestas.has(carta.id)) return;
    const huella =
      opcion === "ninguna"
        ? ["a", "b", "c", "d"]
            .filter((op) => carta[op])
            .map((op) => op + "=" + carta[op].sha256)
            .join(",")
        : carta[opcion]?.sha256;
    if (huella !== voto.sha256) return;
    if (opcion !== "original" && opcion !== "ninguna" && !carta[opcion]?.archivo) return;
    const historial = votos.get(carta.id) ?? new Map();
    historial.set(lote, { ...voto, opcion });
    votos.set(carta.id, historial);
  }

  for (const registro of registrados) {
    for (const voto of [...(registro.historial ?? []), registro]) {
      if (voto.etapa !== "guion") registrar(voto.lote, voto, voto.voto);
    }
  }
  for (const { lote, elecciones } of entregas) {
    for (const voto of elecciones) registrar(lote, voto, voto.opcion);
  }

  const conteos = { aprobadas: 0, arte: 0, fuertes: 0, sin_propuesta: 0, por_revisar: 0 };
  const problematicas = [];
  const casos = new Map();
  const estados = {};
  const cartas = catalogo.filter((c) => c.tipo !== "componente");
  const rondaActual = indice[0]?.lote;
  const pendientes = new Set(
    (lotes.get(rondaActual) ?? [])
      .filter(
        (c) => "abcd".split("").some((op) => c[op]?.archivo) && !votos.get(c.id)?.has(rondaActual),
      )
      .map((c) => c.id),
  );
  for (const carta of cartas) {
    if (carta.estado_arte === "aprobado" || frentesAprobados.has(carta.id)) conteos.aprobadas++;
    else if (carta.estado_arte === "aprobado_sin_marco") conteos.arte++;
    const historial = [...(votos.get(carta.id) ?? [])];
    const ultimaRonda = indice.find(({ lote }) => votos.get(carta.id)?.has(lote))?.lote;
    const ultima = votos.get(carta.id)?.get(ultimaRonda);
    const propuestasSinAceptar = historial.filter(
      ([, v]) => v.opcion === "original" || v.opcion === "ninguna" || v.sin_propuesta,
    ).length;
    for (const problema of ultima?.problemas ?? []) {
      const nombres = casos.get(problema) ?? [];
      nombres.push(carta.nombre);
      casos.set(problema, nombres);
    }
    const estado = ultima
      ? ["original", "ninguna"].includes(ultima.opcion) || ultima.sin_propuesta
        ? "sin_propuesta"
        : "fuertes"
      : propuestas.has(carta.id)
        ? "por_revisar"
        : "sin_propuesta";
    conteos[estado]++;
    estados[carta.id] = { estado, ronda: ultimaRonda, opcion: ultima?.opcion };
    if (propuestasSinAceptar || ultima?.sin_propuesta) {
      problematicas.push({
        id: carta.id,
        nombre: carta.nombre,
        conservaciones: propuestasSinAceptar,
        rondas: historial.length,
        estado,
      });
    }
  }
  problematicas.sort(
    (a, b) =>
      b.conservaciones - a.conservaciones ||
      b.rondas - a.rondas ||
      a.nombre.localeCompare(b.nombre, "es"),
  );
  const grupos = Object.fromEntries(
    ["fuertes", "sin_propuesta", "por_revisar"].map((estado) => [
      estado,
      cartas.filter((c) => estados[c.id].estado === estado).map((c) => c.nombre),
    ]),
  );
  const rondaPendiente = {
    lote: rondaActual,
    cartas: cartas.filter((c) => pendientes.has(c.id)).map((c) => c.nombre),
  };
  const avance = {
    total: cartas.length,
    conteos,
    problematicas,
    estados,
    grupos,
    rondaPendiente,
    casos: [...casos].sort((a, b) => b[1].length - a[1].length),
  };
  writeFileSync(destino, JSON.stringify(avance) + "\n");
  generarCorredor(repo, join(dirname(destino), "corredor.json"), avance, pendientes);
}

const script = fileURLToPath(import.meta.url);
if (process.argv[1] && resolve(process.argv[1]) === script) {
  const repo = resolve(dirname(script), "../..");
  generarAvanceRevision(repo, join(repo, "web/revision/avance.json"));
}
