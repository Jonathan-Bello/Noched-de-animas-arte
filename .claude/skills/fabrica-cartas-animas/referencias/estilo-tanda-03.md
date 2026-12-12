# El estilo de la Tanda 03 (vigente desde el 11-dic-2026)

La Edición 03 cambió el estilo gráfico. Estas reglas mandan sobre `estilo-simple.md`, `familias.md`, `guias/ESTILO_DE_CARTAS.md` y cualquier ficha o guion anterior que diga otra cosa. Salen de las indicaciones de Jonathan del 11-dic-2026 y de sus votos y comentarios en `retoques-tanda-03`, `dictado-casona-0*` y `revision-tanda-03-impresion` (7 al 10-dic).

Si un encargo produce **arcos genéricos, papel picado colgado sin motivo o personas con colores que no les corresponden**, está usando el estilo anterior. Se corrige antes de publicar.

## 1. Fondos: un lugar concreto, sin arcos por defecto

- **Ya no hay fondo de arcos.** El «fondo de arcos en dos planos» del estilo-01 queda retirado. Arcos, pilares y columnas genéricos solo aparecen si el lugar concreto los tiene y la escena se ve desde ahí (el corredor del patio, por ejemplo).
- **Cada escena ocurre en un cuarto identificable** de la casona, con su ID de `guias/espacios-casona.json` y dos anclas propias del cuarto: piano y biombo en la sala de música, mesa y trinchero en el comedor, fogón en la cocina. Ver [fondos de la casona](fondos-casona.md). Los lotes `dictado-casona-0*` pidieron justo esto: «eliminar arcos genéricos», «retirar pilares genéricos», «sustituir los pilares por mesa, sillas o trinchero».
- Cuando el encargo no dice el lugar, **elegirlo y escribirlo** en el guion antes de generar. Nunca dejar que el generador rellene con arcos.
- Fuera de la casona (leyendas, exteriores, visiones), el lugar de la leyenda: el río, la vereda, el monte, la celda.

## 2. Papel picado: es el estilo, no la utilería

- El papel picado vive en **la técnica**: capas recortadas, calados de flor y encaje en telas, velos, manteles, cerámica y en el propio modelado de las formas.
- **No es un objeto de fondo predeterminado.** No colgar guirnaldas de papel picado en techos, vanos, puertas o ventanas «para ambientar». Solo aparece colgado si la escena lo explica (una ofrenda que se está armando, una fiesta) y con un soporte visible: cuerda, clavos, de pared a pared.
- Comentarios de Jonathan que lo motivaron: el techo de Tlahuelpuchi debía quedar «sin papel picado», en Tarot se pidió retirar «el papel picado cortado», en varios fondos el problema era «papel picado suelto», «encima de la puerta» o «que sobresale encima de la ventana».

## 3. Personas según el mazo

| Mazo de la carta | Cómo se dibuja una persona | Ejemplos aprobados |
|---|---|---|
| **Mazo del ánima** (acciones del ánima y habilidades) | **Modelo simplificado «en blanco»**: una persona genérica que no es ningún investigador concreto. Rasgos simples, ropa sencilla de época y colores de la escena, sin los rasgos que identifican a Inés, Rafael, Tomás, Amalia o el Padre Mateo (la flor naranja de Inés, el chaleco verde de Rafael, el sarape de Tomás, el rebozo de Amalia, el abrigo del Padre). Representa a «cualquier investigador», porque el efecto le pasa a cualquiera. «En blanco» significa sin identidad, no pintado de blanco. | Escalofrío, Presencia, Cacería, Travesura (`a03`), Lluvia de objetos (`h04`) |
| **Mazo de investigadores** (herramientas, apoyos, reacciones, objetos) y roles | **El investigador con su identidad**, incluido **su tono de piel real**, tomado de su retrato aprobado (`fabrica/PERSONAJES.md`, `fabrica/CONTINUIDAD.md`). Adjuntar el retrato o el recorte de su mano. La luz de la escena colorea el ambiente, pero no blanquea ni amarillea la piel. | Respirar hondo (Rafael), Limpia con huevo («la piel coincide con Amalia») |
| **Identidades y Espantos** | Solo el ánima, con su propio tono (la Mulata de Córdoba es afrodescendiente). Nadie más. | La Mulata de Córdoba (Edición 03) |

Jonathan confirmó (11-dic-2026) que Escalofrío, Presencia y Cacería ya cumplen esta regla: no se rehacen.

## 4. Color y acabado

- **Una familia de color dominante** por carta, sin velo amarillo encima. Jonathan: «se ve muy amarillento y detesto esa tonalidad, se ve muy de IA. Si una imagen tiene predominación de colores amarillos, hay que revisarlo» (Kit de campo, Limpia con huevo). El ámbar solo como acento de una fuente visible.
- **Fondos de color concreto**, sin degradados ni halos alrededor de la cabeza (Escalofrío).
- **Rostros simples**: formas sencillas, sin detalle de piel ni arrugas finas («el rostro de Amalia se ve muy detallado, hay que simplificarlo»).
- **Materiales agrupados en formas grandes**: la tierra, la ceniza o la escarcha en masas con sombras amplias, no en puntitos (Maldición del entierro: «la tierra se ve muy detallada»).
- **La ceniza** se dibuja como en Acecho A (`web/ediciones/03/frentes/h1.webp`): agrupada, con el contorno de cada huella legible, y con brillo suave cuando la revela una luz (Huellas de ceniza: «falta que brillen»).
- **Luces de época**: faroles con soporte visible, no focos modernos (Luces parpadeantes).
- **Construcción coherente**: vigas y hornos continuos, velas apoyadas, flores sin duplicar ni cortadas, una sola bisagra por puerta si así es el modelo (Olor a azufre: «basate en la puerta de Portazo»).

## 5. Referencias de acabado

Las cartas de `guias/punto-de-estilo.json` se cambiaron el 11-dic-2026 por frentes de la Tanda 03 sin arcos, **dos por familia**: Respirar hondo y Limpia con huevo (investigadores), Lluvia de objetos y Lamento (mazo del ánima), Olor a azufre y Huellas de ceniza (evidencias), La Mulata de Córdoba y La Bruja (identidades), Hacha nocturna y Mirada de cabra (Espantos). Cada encargo adjunta solo las dos de su familia (`control.py` las elige por el tipo de carta). Travesura, La Llorona y Espejo de mano dejaron de adjuntarse porque sus arcos empujaban al estilo anterior.

## Párrafo para el prompt (pegar después del párrafo de punto de estilo)

```text
Estilo vigente (Tanda 03): la escena ocurre en un lugar concreto [LUGAR y sus dos anclas]; no dibujes arcos, pilares ni columnas genéricos, ni guirnaldas de papel picado colgadas: el papel picado está solo en la técnica de recorte y en los calados de telas y cerámica. De las cartas de estilo adjuntas toma solo el acabado de papel, no su escenario. Una familia de color dominante, sin velo amarillo; fondos de color concreto, sin degradados ni halos. Rostros con formas simples. Materiales como tierra, ceniza o escarcha agrupados en formas grandes.
[Mazo del ánima] Si aparece una persona, es una figura simplificada y genérica que no es ningún investigador concreto: rasgos simples, ropa sencilla en los colores de la escena, sin la flor naranja de Inés, el chaleco verde de Rafael, el sarape de Tomás, el rebozo de Amalia ni el abrigo del Padre Mateo.
[Mazo de investigadores] El investigador conserva su identidad y su tono de piel del retrato adjunto; la luz no la blanquea ni la amarillea.
```
