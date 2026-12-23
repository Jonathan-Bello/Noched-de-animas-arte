# Noche de Ánimas · Sitio del archivo de arte

## Link del proyecto publicado

https://jonathan-bello.github.io/Noched-de-animas-arte/

## Descripción

Sitio público del juego de cartas Noche de Ánimas. Reúne las cartas con su historial de arte, los personajes, las 21 ánimas con sus leyendas y fuentes, el sistema de diseño del mazo, el archivo del juego 3D y las herramientas del taller para comparar y votar ilustraciones.

## Rol

Desarrollador web y diseñador.

## Tecnologías usadas

- Astro
- Tailwind CSS
- TypeScript
- Three.js (visor de modelos 3D)
- Python (PDF de imprenta)
- GitHub Actions y GitHub Pages

## Requisitos

- Node.js 22.12 o superior
- npm
- Python 3.12 con las dependencias de `requirements.txt`
- Variables de entorno: ninguna.

```bash
cd sitio
python -m pip install -r requirements.txt
npm install
npm run dev      # http://localhost:4321/Noched-de-animas-arte/
npm run build    # revisa tipos y genera sitio/dist
npm run enlaces  # busca enlaces, anclas e imágenes rotas en dist
npm run format   # antes de cada commit
```

## Retos técnicos

- Casi doscientas páginas estáticas generadas desde el catálogo del juego y los manifiestos de cada edición, sin copiar datos a mano.
- Migración completa de páginas HTML sueltas a Astro sin cambiar ninguna dirección publicada.
- Comparador de ilustraciones que guarda los votos en el navegador y descarta los que ya no corresponden a la imagen votada.
- Visor 3D que descarga Three.js solo al abrir un modelo y libera la memoria al cerrarlo.
- Las reglas de estilo se leen de la skill de ilustración al compilar, para que el sitio y la skill no se contradigan.

## Resultado

Un solo proyecto Astro para todo el sitio, con un menú, un layout y una hoja de estilos. Cada página es una lista de secciones que se pueden localizar y editar por su nombre.

## Fecha de referencia

- Primer commit del sitio: 2026-11-21 (`095b872`).

## Notas para portafolio

- Categoría sugerida: `web`.
- ¿Destacado? Por decidir.
- ¿Entrada independiente o parte de un grupo? Forma parte de Noche de Ánimas, junto al juego de cartas y el juego 3D.

## Créditos

Desarrollado por Jonathan Alexis Bello López.

---

# Guía para modificarlo

## Dónde se cambia cada cosa

| Quiero cambiar…                                    | Archivo                                                               |
| -------------------------------------------------- | --------------------------------------------------------------------- |
| El menú o los enlaces del pie                      | `src/data/navigation.ts`                                              |
| Colores, tipografías y clases comunes              | `src/styles/global.css`                                               |
| El encabezado o el pie                             | `src/layouts/Header.astro`, `src/layouts/Footer.astro`                |
| SEO, fuentes y estructura general                  | `src/layouts/Layout.astro`                                            |
| Una sección de una página                          | `src/components/pages/<página>/<Página><Bloque>.astro`                |
| El orden de las secciones                          | `src/pages/<página>.astro`                                            |
| La explicación de la partida y los modos           | `src/data/game.ts`                                                    |
| El lore y las fuentes de un ánima                  | `src/content/animas/<id>.json`                                        |
| Las novedades del Historial de arte                | `src/data/artNews.ts`                                                 |
| Paletas, medidas y ejemplos del sistema de diseño  | `src/data/designSystem.ts`                                            |
| Los pasos de Cómo colaborar                        | `src/data/contribute.ts`                                              |
| Contacto, crédito y titular                        | `src/data/site.json` (con `null` se muestra «Por definir»)            |
| Qué necesita una pieza pendiente                   | `src/data/production.json` (`"abierta": true` activa el botón)        |
| Qué hace una carta, sus copias o su estado de arte | El catálogo del juego, con `herramientas/catalogo_juego.mjs`          |
| La mesa jugable, la libreta o el reglamento        | `app/` del repo del juego y luego `herramientas/sincronizar_juego.py` |
| El arte de una edición                             | `web/ediciones/03.json`, siguiendo el proceso de `AGENTS.md`          |

Cada página de `src/pages/` importa las secciones de su carpeta: abre la página, busca el componente y ahí está el código.

## Carpetas

```
src/
├─ assets/fonts/        DejaVu Serif Condensed y Liberation Serif, con sus licencias
├─ components/
│  ├─ pages/<página>/   secciones de cada página
│  ├─ ui/               piezas reutilizables: Button, PageHeader, WikiSection…
│  ├─ cards/            miniaturas de cartas
│  └─ icons/            íconos SVG
├─ content/animas/      una ficha por ánima (Content Collection)
├─ data/                textos y listas que se editan a mano
├─ layouts/             Layout, Header, Footer y Redirect
├─ lib/                 lectura de catálogos y ediciones al compilar
├─ pages/               rutas; solo componen secciones
├─ styles/global.css    tokens y utilidades
└─ utils/               funciones sin dependencias del proyecto
```

`scripts/preparar.mjs` copia a `public/` las imágenes y los datos del repositorio y genera los PDF. Las carpetas `web`, `iconos`, `objetos`, `catalogo`, `archivo` y `fabrica` de `public/` son copias: se borran en cada compilación y no se editan ahí.

## Diferencias con el stack habitual

- **GitHub Pages en lugar de Netlify.** El sitio ya está publicado ahí. Por eso los enlaces internos pasan por `url()`, que agrega `/Noched-de-animas-arte/`, y las páginas terminan en `.html` (`build.format: "file"`).
- **`compressHTML: true`.** Con el valor por defecto de Astro 7, un salto de línea entre texto y enlace deja las palabras pegadas.
- **Las imágenes de cartas no pasan por `astro:assets`.** Son archivos públicos en `web/`, ya optimizados y enlazados desde fuera del sitio.
- **Alias `@repo/*`.** Apunta a la raíz del repositorio, donde viven los catálogos.
- **Sin rama `dev`.** Los cambios llegan a `main` por pull request.
- **Sin botón de WhatsApp ni idiomas.** No hay un contacto definido y el sitio está solo en español.

## Reglas

- Los datos de las cartas no se escriben en las páginas: salen del catálogo.
- El sitio nunca carga archivos de Git LFS. `preparar.mjs` descarta cualquier puntero.
- De `fabrica/` solo se publica un extracto de `catalogo_juego.json`, sin los textos de identidades y Espantos.
- La interactividad son Web Components con `data-*`. Si un componente lee la URL, debe esperar a `astro:page-load`: al conectarse, `ClientRouter` aún no la ha cambiado.
- `web/juego/` es una copia de la mesa del repo del juego y no se edita ahí. `web/mesa/` conserva arte y el reglamento v5 que usan las ediciones y los lotes de revisión.
- El archivo 3D lee `catalogo/archivo-3d.json`, que separa conceptos, hojas históricas y modelos. No incorporar fotografías personales ni el GDD privado.

## Publicar

GitHub Actions compila cada pull request y publica al llegar a `main` (`.github/workflows/sitio.yml`). Revisa formato, tipos y enlaces antes de publicar.

## Edición 03 y rasgos del ánima

La compilación genera el PDF de tabloides con su reverso por pieza y las ilustraciones individuales desde el manifiesto de la Edición 03. `web/ediciones/03/arte.json` conserva el archivo de origen y los hashes. Los tabloides ocupan todas las casillas y señalan los recambios de Cordura, que usa los retratos de los cinco investigadores.

Para montar los ocho PNG aprobados de los rasgos, ejecuta desde la raíz:

```sh
python herramientas/montar_rasgos.py /ruta/png-aprobados
```

La carpeta debe contener los ocho `rasgo_<id>.png` con los IDs del catálogo. Usa `--fuentes-tipograficas` si DejaVu Serif está en una carpeta distinta de la estándar de Linux.
