import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { aplicarMarco } from "./marco.mjs";

const sitio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repo = resolve(sitio, "..");
const out = resolve(sitio, "publicacion");
const dist = join(sitio, "dist");
const astroCompleto = process.env.SITIO_ASTRO === "true";

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

if (astroCompleto) {
  cpSync(dist, out, { recursive: true });
} else {
  cpSync(join(sitio, "public"), out, { recursive: true });
  for (const entrada of readdirSync(repo, { withFileTypes: true })) {
    if (entrada.isFile() && /\.(html|css|js)$/.test(entrada.name)) {
      cpSync(join(repo, entrada.name), join(out, entrada.name));
    }
  }

  const migradas = [
    "index.html",
    "archivo-3d.html",
    "personajes.html",
    "personajes",
    "roles",
    "animas.html",
    "animas",
    "bestiario/la-llorona.html",
    "guia-editorial.html",
    "sistema-de-diseno.html",
    "herramientas.html",
    "cartas.html",
    "cartas",
    "retoques-arte.html",
    "rasgos-del-anima.html",
    "ediciones.html",
    "ediciones",
    "_astro",
  ];

  for (const ruta of migradas) {
    const origen = join(dist, ruta);
    const destino = join(out, ruta);
    if (!existsSync(origen)) throw new Error("Falta compilación: " + ruta);
    mkdirSync(dirname(destino), { recursive: true });
    cpSync(origen, destino, { recursive: true });
  }
}

const conMarco = aplicarMarco(out, dist);
console.log(`Marco común aplicado a ${conMarco} páginas heredadas.`);
console.log("Publicación lista: " + (astroCompleto ? "Astro completo" : "sitio híbrido con wiki y archivo 3D"));
