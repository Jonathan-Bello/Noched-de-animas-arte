# Cronología de archivos importados

Fechas de modificación observadas; no equivalen a creación original. Aprobaciones con evidencia en catalogo/aprobaciones.json.

| Fecha observada | Archivos | Colecciones |
|---|---:|---|
| 2026-11-10 | 1 | fuentes_iniciales |
| 2026-11-13 | 4 | exportaciones_historicas, previas_de_trabajo |
| 2026-11-14 | 647 | Arte_B_Corregido, Guia_Artistica_Noche_de_Animas, Noche_de_Animas_Importacion_Web, arte_nuevo_B_prueba, exportaciones_historicas, previas_de_trabajo |
| 2026-11-15 | 650 | Arte_Demo_Actual, Expansion_Roles_Arte_v03, Expansion_Roles_Arte_v04, Expansion_Roles_Arte_v05, Expansion_Testigos_v01, Expansion_Testigos_v02, Noche_de_Animas_Espiritu_v10, Noche_de_Animas_Roles_v04, Noche_de_Animas_Roles_v05, Noche_de_Animas_Roles_v09, Personajes_y_Portada_Propuestas, Referencias_Personajes_Aprobados, previas_de_trabajo |
| 2026-11-16 | 95 | Expansion_Roles_Arte_v06_Tecnico, Expansion_Roles_Arte_v07_Asistente, Expansion_Roles_Arte_v08_Piernas, Guia_Artistica_Noche_de_Animas, Noche_de_Animas_Espiritu_v10, Noche_de_Animas_Roles_v09 |

## Ediciones de la baraja

- **01. Tanda original.** El catálogo de prueba conservado en `historial/2026-11-10/fuentes_iniciales.json` tiene 12 páginas, 14 identidades con sus Espantos y cinco modelos de reverso. Se publica el PDF original mediante su ruta fijada y su SHA-256.
- **02. Tanda anterior.** Instantánea de los frentes, reversos y reglamento de mesa previos al cierre artístico. El manifiesto fija sus archivos y huellas.
- **03. Tanda cerrada para jugar.** Mismas reglas, cantidades y parejas de frente y reverso, con 21 frentes actualizados. Los montajes se identifican por su origen. Pentagrama, Velar y la plantilla de cordura quedan como provisionales utilizables.

La página de [ediciones](https://jonathan-bello.github.io/Noched-de-animas-arte/ediciones.html) reúne el catálogo original y las galerías y paquetes de las tandas 02 y 03. Las próximas ediciones se agregan con un número nuevo. Los manifiestos publicados fijan cada cara por SHA-256 y registran el commit de origen cuando se reutiliza un recurso existente.

### 6 de diciembre de 2026 · Corrección de la edición 03

Se recuperaron 42 frentes a partir de los votos de Dictado 02 a 06, Fondos de la casona, Estilo 03, Ajustes y la revisión del Termómetro. El [manifiesto de la edición oficial](web/ediciones/03.json) registra el lote, la opción y el SHA-256 de cada elección recuperada. Las aprobaciones expresas constan en el [catálogo de aprobaciones](catalogo/aprobaciones.json).

El Guardián del Entierro es la identidad aprobada de Continuidad 01. Ronda nocturna y Maldición del entierro conservan sus frentes de mesa y quedan señaladas mientras se identifica el archivo de la revisión elegida de cada Espanto. Interferencia conserva la versión que el autor ratificó en la edición oficial.

### 6 de diciembre de 2026 · Primera tirada y revisión de la edición 03

El archivo de imprenta `Noche_de_Animas_Imprenta_Margenes_Corregidos.pdf` conserva 128 cartas físicas en 79 diseños de frente y 10 fichas de consulta. Contiene 14 identidades y sus Espantos, sin roles. El catálogo web presenta sus páginas y las compara con la edición 03. El PDF del catálogo visual previo sigue disponible como pieza histórica independiente.

En la página 185 del PDF de imprenta, el Espanto del Ánima en pena se titula **Cadenas**. En la edición 02, el catálogo del juego ya le asigna el nombre **Penitencia** al ID `es_anima`. El [cambio de la demo del 15 de noviembre](https://github.com/Jonathan-Bello/NOCHE-DE-ANIMAS/commit/44e7c4d2ed288a16f6b0369abc7598a79ce39678) renombró el Espanto y cambió el frente y el arte de su final. La [actualización al reglamento v5](https://github.com/Jonathan-Bello/NOCHE-DE-ANIMAS/commit/15574c781d7f08cfe392556b2c320dc3bd8fda3c) modificó después su efecto en el motor.

El autor mantiene en revisión la edición 03. La ficha de la Mulata de Córdoba incorpora la opción A de Retoques 04. El manifiesto registra los retoques pendientes y enlaza las variantes que se pudieron recuperar.
