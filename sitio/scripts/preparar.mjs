// Copia a public/ lo que el sitio sirve tal cual desde el repositorio.
// Solo archivos fuera de Git LFS: el sitio nunca descarga originales (no gasta el límite de LFS).
import {
  cpSync,
  rmSync,
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
  statSync,
  readdirSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

import { generarAvanceRevision } from "./avance-revision.mjs";

const SITIO = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = join(SITIO, "..");
const PUBLIC = join(SITIO, "public");

// Carpetas que genera este script. El resto de public/ (favicon, robots.txt…) se edita a mano.
const GENERADAS = ["web", "iconos", "objetos", "catalogo", "archivo", "fabrica"];
const COPIAR = [
  "web",
  "iconos",
  "archivo/arte",
  "catalogo/revision-lote-01.json",
  "catalogo/archivo-3d.json",
  "catalogo/canon.cartas.json",
  "catalogo/aprobaciones.json",
  "catalogo/ilustraciones_roles_aprobadas.json",
  // Los SVG del archivo de íconos; sus PNG están en Git LFS y se ven en miniatura.
  ...JSON.parse(readFileSync(join(REPO, "iconos/manifest.json"), "utf8")).iconos.flatMap(
    ({ formatos }) => formatos.svg?.objeto ?? [],
  ),
];

const REGLAMENTO_V5 = join(REPO, "web/mesa/reglamento.html");

const esPunteroLFS = (f) => {
  const st = statSync(f);
  if (st.size > 300) return false;
  return readFileSync(f, "utf8").startsWith("version https://git-lfs.github.com/spec/");
};

for (const carpeta of GENERADAS) rmSync(join(PUBLIC, carpeta), { recursive: true, force: true });
let saltados = 0;
for (const rel of COPIAR) {
  const origen = join(REPO, rel);
  if (!existsSync(origen)) {
    console.warn(`· no existe: ${rel}`);
    continue;
  }
  cpSync(origen, join(PUBLIC, rel), {
    recursive: true,
    filter: (f) => {
      // El reglamento v5 es fuente de los paquetes de las ediciones 02 y 03, no una página.
      if (f === REGLAMENTO_V5) return false;
      if (statSync(f).isFile() && esPunteroLFS(f)) {
        saltados++;
        return false;
      }
      return true;
    },
  });
}
// Versión pública del catálogo: sin los textos de identidades y Espantos, que revelan
// información de juego. El catálogo fuente conserva todos sus datos.
const rutaCatalogo = "fabrica/catalogo_juego.json";
const catalogo = JSON.parse(readFileSync(join(REPO, rutaCatalogo), "utf8"));
const camposCarta = [
  "id",
  "nombre",
  "tipo",
  "id_arte",
  "cantidad",
  "reverso",
  "estado_arte",
  "vista",
  "ilustracion_aprobada",
];
const seleccionar = (registro, campos) =>
  Object.fromEntries(
    campos
      .filter((campo) => Object.hasOwn(registro, campo))
      .map((campo) => [campo, registro[campo]]),
  );
const catalogoPublico = {
  cartas: catalogo.cartas.map((carta) =>
    seleccionar(
      carta,
      carta.tipo === "identidad" || carta.tipo === "espanto"
        ? camposCarta
        : [...camposCarta, "uso"],
    ),
  ),
  reversos: catalogo.reversos.map((reverso) => seleccionar(reverso, ["id", "id_arte", "nombre"])),
};
mkdirSync(join(PUBLIC, "fabrica"), { recursive: true });
writeFileSync(join(PUBLIC, rutaCatalogo), JSON.stringify(catalogoPublico) + "\n");
const edicion03 = JSON.parse(readFileSync(join(REPO, "web/ediciones/03.json"), "utf8"));
const rasgos = edicion03.cartas.filter((carta) => carta.tipo === "rasgo");
if (
  rasgos.length > 0 &&
  (rasgos.length !== 8 || !edicion03.reversos.some((reverso) => reverso.id === "rasgo_reverso"))
) {
  throw new Error("La edición v7 requiere los ocho rasgos y su reverso común");
}
const imprimir03 = rasgos.length === 8 ? ["--imprimir-edicion-03"] : [];
execFileSync("python3", [join(SITIO, "scripts/ediciones.py"), ...imprimir03], { stdio: "inherit" });
generarAvanceRevision(REPO, join(PUBLIC, "web/revision/avance.json"));
const contar = (d) =>
  readdirSync(d, { withFileTypes: true }).reduce(
    (n, e) => n + (e.isDirectory() ? contar(join(d, e.name)) : 1),
    0,
  );
console.log(`public/ listo: ${contar(PUBLIC)} archivos (${saltados} punteros LFS omitidos).`);
