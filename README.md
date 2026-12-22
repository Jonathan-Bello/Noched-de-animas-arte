# Noche de Ánimas · biblioteca de arte

Fuente de recursos gráficos, versiones y evidencia de aprobación para tres proyectos separados: esta biblioteca, el juego de cartas y el juego 3D inspirado en él.


## Fábrica de arte

Todo el trabajo nuevo pasa por [`fabrica/`](fabrica/README.md): qué cartas tiene el juego y en qué estado está su arte ([`CARTAS_DEL_JUEGO.md`](fabrica/CARTAS_DEL_JUEGO.md)), cómo se pide arte a ChatGPT ([`PROMPT_CHATGPT.md`](fabrica/PROMPT_CHATGPT.md)), cómo se revisa ([`CONTROL_IA.md`](fabrica/CONTROL_IA.md)) y el plan de trabajo ([`PLAN.md`](fabrica/PLAN.md)).

## Iconos

[Sistema de cartas: significado y usos](iconos/cartas/README.md) · [Colecciones históricas](iconos/README.md) · [Galería de 37 iconos](https://jonathan-bello.github.io/Noched-de-animas-arte/iconos/galeria.html) · [Manifiesto](iconos/manifest.json). Evidencias, defensas, tipos, UI, familias de cartas y referencias conceptuales del HUD 3D.

## Qué usar

- `catalogo/canon.cartas.json`: selección final de cartas con aprobación documentada, rutas inmutables y SHA-256.
- `catalogo/aprobaciones.json`: evidencia y alcance (identidad, escena o carta); las entregas posteriores no son aprobadas automáticamente.
- `catalogo/inventario.json`: cada archivo conservado, origen local, versión, fechas observadas y duplicados por contenido.
- `historial/`: entregas agrupadas por fecha y colección; los binarios se guardan una sola vez en `objetos/`.
- `CRONOLOGIA.md`, `catalogo/evolucion.json` y el [Historial de arte](https://jonathan-bello.github.io/Noched-de-animas-arte/galeria.html): evolución y revisión visual.
- [Cartas aprobadas](https://jonathan-bello.github.io/Noched-de-animas-arte/aprobados.html) en el sitio. El código del sitio está en [`sitio/`](sitio/README.md).
- `catalogo/seleccion_roles.json`: candidatos v09 para revisar, sin promoverlos al canon.
- `PENDIENTES.md`: pentagrama, Vigía y decisiones que faltan.

## Obtener y comprobar

Se requiere Git LFS para descargar imágenes y PDF originales:

```sh
git lfs install
git lfs pull
python herramientas/verificar.py
python herramientas/exportar.py --destino exportaciones/cartas
```

El exportador solo usa cartas aprobadas del canon y verifica sus hashes. Conserva formatos, IDs, reversos y cantidades del manifiesto de importación. No exporta propuestas por ser las más recientes.

Para los otros proyectos: fijar este repositorio a un commit/tag concreto; ejecutar el exportador y conservar `arte.lock.json` junto a los recursos. `--comprobar` detecta diferencias o archivos adicionales en una exportación, sin modificarla.

## Historia importada

Los commits se crean en la fecha real de esta migración; sus mensajes identifican la fecha de los archivos importados. No se falsifican fechas de Git. La cronología usa primero fechas explícitas de las guías/entregas y después la última modificación observada, siempre identificada como aproximación; las fechas de creación de Windows pueden reflejar copias.

Los originales permanecen en la carpeta local. No se incluyen ZIP redundantes, fotos personales, dependencias, herramientas de navegador ni código de los otros juegos. Los trabajos 3D se registran en el mapa de separación, sin mezclarlos con las cartas aprobadas. Los PDF históricos son evidencia de exportación, no una aprobación automática.

## Recursos públicos para el equipo de arte

Las vistas web se construyen a partir de los WebP del canon. En un checkout que tenga los originales de Git LFS, instalar Pillow (versión utilizada: 13.0.0) y ejecutar:

```sh
python herramientas/miniaturas.py
python herramientas/paquete_referencias.py ../Noche_de_Animas_Referencias.zip
```

El primer comando verifica el SHA-256 del original y guarda las dimensiones web en `web/miniaturas/`. El manifiesto contiene las huellas del original y de cada vista. El segundo comando valida las vistas medias y genera fuera del repositorio un ZIP con ellas y el índice de cartas. Los valores nulos del índice identifican campos sin correspondencia documentada.

Después de aprobar una versión, en **GitHub → Releases → Draft a new release** elige un tag de la revisión aprobada, adjunta `Noche_de_Animas_Referencias.zip` en los archivos de la Release y publica la Release. Copia el enlace público del adjunto en Descargas. El ZIP se distribuye como adjunto de Release.
