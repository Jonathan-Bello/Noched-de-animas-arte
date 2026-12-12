# Sitio público (Astro + Tailwind)

El sitio del archivo de arte. Se compila con Astro 5 y Tailwind CSS 4 y se publica en GitHub Pages con GitHub Actions (`.github/workflows/sitio.yml`).

## Comandos

```bash
cd sitio
python -m pip install -r requirements.txt
npm install
npm run dev      # copia los archivos públicos y abre el servidor en http://localhost:4321/Noched-de-animas-arte/
npm run build    # genera sitio/dist
```

## Cómo está armado

| Carpeta | Qué hay |
|---|---|
| `src/pages/` | Una página por sección: `index`, `juego`, `personajes`, `cartas`, `produccion`, `colaborar`, `descargas` |
| `src/layouts/` | `Wiki` (fichas y portada), `Base` (páginas con Tailwind) y `ArchivoPublico` (3D); los tres usan `Cabecera` y `Pie` |
| `src/components/Cabecera.astro`, `Pie.astro` | El marco común: un solo menú (definido en `src/lib/url.ts`) y el pie con el Taller |
| `src/estaticos/marco.css` | Hoja del marco sin Tailwind; se publica como `marco.css` para que la usen también las páginas heredadas |
| `scripts/marco.mjs` | Al empaquetar, sustituye la cabecera y el pie viejos de las páginas heredadas por el marco compilado |
| `src/components/` | `Carta` (miniatura con su proporción 58 × 88), `Estado` (etiqueta de estado del arte), `Evidencia` (ícono y nombre), `Encabezado` |
| `src/lib/datos.ts` | Lee los datos del repositorio al compilar: `fabrica/catalogo_juego.json`, `catalogo/ilustraciones_roles_aprobadas.json` |
| `src/lib/url.ts` | Rutas con la base de GitHub Pages y la navegación |
| `src/data/` | Textos editables: novedades de la portada, qué necesita cada pieza en Producción, datos del sitio (contacto, crédito, titular) y leyendas de las ánimas |
| `src/styles/global.css` | Tema de Tailwind: colores del sitio, paleta del mazo, colores de estado y las tipografías de las cartas |
| `src/assets/fuentes/` | DejaVu Serif Condensed Bold (títulos) y Liberation Serif (leyendas), con sus licencias |
| `scripts/preparar.mjs` | Copia a `public/` lo que se sirve tal cual: miniaturas (`web/`), íconos, datos y las páginas heredadas |

## Reglas

- **Los datos no se escriben a mano en las páginas.** Qué hace cada carta, copias, reversos y estados salen del catálogo del juego. Si algo está mal, se corrige en el catálogo (`herramientas/catalogo_juego.mjs`).
- **El sitio nunca carga archivos de Git LFS.** Solo usa `web/` (miniaturas fuera de LFS), los SVG de íconos y los JSON. `preparar.mjs` descarta cualquier puntero LFS.
- **`fabrica/` no se publica** salvo `catalogo_juego.json`, que se genera con los campos de consulta de la galería. Las fichas y los prompts son internos.
- **Para editar textos que decide Jonathan** (contacto, crédito, titular), cambia `src/data/sitio.json`. Mientras un valor sea `null`, el sitio muestra «Por definir».
- **Para abrir una pieza a colaboradores**, pon `"abierta": true` en `src/data/produccion.json`: aparece el botón «Tomar esta pieza», que abre el Issue con el id ya escrito.

## Páginas heredadas

Todas reciben el mismo menú y pie al empaquetar (`scripts/marco.mjs`): no se edita el menú en cada HTML, sino en `src/lib/url.ts`.

Estas páginas aún son el HTML anterior y se copian tal cual: `sistema-de-diseno.html`, `aprobados.html`, `galeria.html` (Historial), `iconos/galeria.html` y `iconos/cartas/*.html`. Se migran a Astro en la siguiente etapa. Como el sitio genera `juego.html` y no `juego/index.html` (`build.format: "file"`), sus enlaces siguen funcionando.

## Portada y fichas de la wiki

La portada en `/Noched-de-animas-arte/index.html` enlaza con las fichas de Alex y La Llorona y con la guía editorial. Las rutas anteriores de personajes y del sistema de diseño siguen disponibles.

## Imprimir y consultar el arte de la Edición 03

El comando de compilación genera el PDF de tabloides compactos con su reverso por pieza y las ilustraciones individuales desde el manifiesto de la Edición 03. En la página de la edición, «Ver arte solo» abre la ilustración independiente o el recorte del área ilustrada del frente. El índice `web/ediciones/03/arte.json` conserva el archivo de origen y los hashes.

Los tabloides de la Edición 03 ocupan todas las casillas y señalan los recambios de Cordura. La escala de Cordura usa los retratos de Inés, Rafael, Tomás, Amalia y Padre Mateo.

## Publicar

GitHub Actions compila Astro y ejecuta `sitio/scripts/empaquetar-publicacion.mjs`. El modo híbrido conserva las páginas heredadas y superpone la portada Astro, las fichas, la guía editorial y `archivo-3d.html`. Los pull requests compilan. Los cambios en `main` pueden desplegarse en el mismo sitio de Pages.

Activa `SITIO_ASTRO=true` sólo después de migrar y validar las rutas existentes, sus anclas y los datos del paquete público. Consulta las fases de la propuesta antes de cambiar la variable.

## Rasgos del ánima (reglamento v7)

La sección `rasgos-del-anima.html` se alimenta del catálogo del juego y de la edición 03. Para montar los ocho PNG aprobados, instala las dependencias de `sitio/requirements.txt` y ejecuta desde la raíz:

```sh
python herramientas/montar_rasgos.py /ruta/png-aprobados
cd sitio
npm run build
```

La carpeta de origen debe contener los ocho `rasgo_<id>.png` con los IDs del catálogo. Usa `--fuentes-tipograficas` si las fuentes DejaVu Serif están en una carpeta distinta de la estándar de Linux. El montaje incorpora el arte independiente, el frente con título, familia y efecto, el reverso único y las huellas SHA-256. La compilación genera el PDF a doble cara cuando el manifiesto contiene el lote completo. El paquete v7 sigue las cantidades del catálogo del motor.
