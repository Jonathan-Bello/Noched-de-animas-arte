// Pone el marco común (cabecera, menú y pie compilados por Astro) en las páginas heredadas.
// Así todas las páginas publicadas comparten el mismo menú aunque aún no estén migradas.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

/** Sección del menú que marca cada página heredada. */
const SECCION = {
  "juego.html": "juego",
  "cartas.html": "cartas",
  "personajes.html": "personajes",
  "sistema-de-diseno.html": "diseno",
  "iconos/galeria.html": "diseno",
  "iconos/cartas/sistema-vigente.html": "diseno",
};

const recortar = (html, inicio, fin) => {
  const a = html.indexOf(inicio);
  const b = a < 0 ? -1 : html.indexOf(fin, a);
  if (a < 0 || b < 0) throw new Error(`Marco no encontrado: ${inicio}`);
  return html.slice(a, b + fin.length);
};

/** Extrae el marco de una página Astro compilada. */
export function leerMarco(dist) {
  const html = readFileSync(join(dist, "index.html"), "utf8");
  const cabecera = recortar(html, '<a class="marco-salto"', "</header>");
  const pie = recortar(html, '<footer class="marco-pie"', "</footer>");
  const hoja = html.match(/<link rel="stylesheet" href="([^"]*marco\.css)"/)?.[1];
  if (!hoja) throw new Error("Falta el enlace a marco.css en index.html");
  return { cabecera, pie, hoja };
}

const marcarActual = (cabecera, seccion) =>
  cabecera
    .replaceAll(' aria-current="page"', "")
    .replaceAll(`data-seccion="${seccion}"`, `data-seccion="${seccion}" aria-current="page"`);

const heredadas = (dir, base = dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const ruta = join(dir, e.name);
    if (e.isDirectory()) return dir === base && e.name === "iconos" ? heredadas(ruta, base) : (dir !== base ? heredadas(ruta, base) : []);
    return e.name.endsWith(".html") ? [ruta] : [];
  });

/** Sustituye la cabecera vieja (.mast.portal-nav) y el pie de cada página heredada de `salida`. */
export function aplicarMarco(salida, dist) {
  const { cabecera, pie, hoja } = leerMarco(dist);
  let n = 0;
  for (const archivo of heredadas(salida)) {
    let html = readFileSync(archivo, "utf8");
    if (html.includes('data-marco="cabecera"') || !html.includes('<header class="mast portal-nav">')) continue;
    const rel = relative(salida, archivo).replaceAll("\\", "/");
    const propia = marcarActual(cabecera, SECCION[rel] ?? "");
    html = html.replace(/<a class="salto"[^>]*>[^<]*<\/a>/, "");
    html = html.replace(/<header class="mast portal-nav">[\s\S]*?<\/header>(<script>const menuArchivo[\s\S]*?<\/script>)?/, propia);
    // Algunas heredadas omiten </head> y </body> (son opcionales en HTML).
    if (/<footer>[\s\S]*?<\/footer>/.test(html)) html = html.replace(/<footer>[\s\S]*?<\/footer>/, pie);
    else if (html.includes("</body>")) html = html.replace("</body>", `${pie}</body>`);
    else html += pie;
    const enlace = `<link rel="stylesheet" href="${hoja}">`;
    html = html.includes("</head>") ? html.replace("</head>", `${enlace}</head>`) : html.replace(propia, `${enlace}${propia}`);
    writeFileSync(archivo, html);
    n++;
  }
  return n;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [salida, dist] = process.argv.slice(2);
  if (!salida || !dist || !existsSync(salida)) throw new Error("Uso: node marco.mjs <salida> <dist>");
  console.log(`Marco aplicado a ${aplicarMarco(salida, dist)} páginas heredadas.`);
}
