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

Las cartas de `guias/punto-de-estilo.json` se cambiaron el 11-dic-2026 por **las favoritas de Jonathan en cada una de las diez familias**, al menos dos por familia (lista en [estilo-simple.md](estilo-simple.md)). Cada encargo adjunta solo las de su familia (`control.py` las elige por el tipo de carta; las familias sin anclas usan las marcadas «general»). Donde una ancla tiene arcos o papel picado colgado, `no_copiar` lo dice: de ella se toma el acabado, no el escenario. Travesura, La Llorona y Espejo de mano dejaron de adjuntarse.

## 6. Qué hace buenas a las favoritas de Jonathan

Análisis de las 32 cartas de punto de estilo (11-dic-2026). Cada propuesta se compara contra estos puntos antes de publicarla.

1. **Una sola idea que se lee a tamaño de carta.** El sujeto y su efecto en el mismo cuadro: la cámara y la mecedora que se mueve, el sensor y el gas que entra por la toma, la lámpara y las huellas que revela, el dedo en el casete y el susurro que sale. Si hay que explicar la imagen, sobra algo.
2. **El sujeto grande y cerca.** Ocupa la mitad del cuadro o más, casi siempre al centro o en diagonal clara. El fondo es un cuarto concreto resuelto con pocos elementos (una repisa, un reloj, dos cuadros, un piano), más oscuro y menos detallado que el sujeto.
3. **Una familia de color y un solo acento.** Dos o tres tonos dominan (guinda, petróleo, carmín) y un único color contrastante lleva la mirada: el violeta de la lámpara UV, el amarillo del azufre, el verde del sensor, el azul frío de los espíritus. Los Espantos van casi en monocromo rojo; Bajo cero casi en monocromo petróleo.
4. **La luz sale de algo visible.** Velas, un farol, una lámpara, la luna o el fuego del pacto. El brillo es local y cálido; no hay halos ni degradados de fondo.
5. **Papel recortado de verdad.** Formas planas en capas, siluetas limpias, grano de papel y sombras cortas de contacto. Los calados están en telas, tapetes, marcos y cerámica (Té de tila, La Devota, el Chocarrero), no colgados del techo.
6. **Lo sobrenatural como humo o cinta de papel.** Fantasmas translúcidos con bordes recortados, cintas de sonido, sombras de manos. Rostros de espíritu mínimos: dos ojos y una boca.
7. **Sugerir antes que mostrar.** Las más fuertes insinúan: el azufre bajo la puerta, los ojos bajo la escalera (Demonio), las sombras de manos (Desde la penumbra). El ánima completa solo en Identidades y Espantos.
8. **Gesto claro y rostro simple.** Poses que cuentan la acción (gritar, huir, abrir los brazos, respirar con la mano en el pecho), con ojos gráficos y pocas líneas en la cara.
9. **Objetos con cuerpo.** Aparatos y objetos con canto, correas, botones y sombra de contacto, sin brillo cromado. El objeto del juego es reconocible por su silueta.
10. **Acentos de casa, pocos.** Cempasúchil y velas pequeños, en las esquinas o en primer plano, nunca tapando la acción.

Lo que **no** se toma de ellas: los arcos y el papel picado colgado que aparecen en 17 de las 32 (campo `no_copiar` en `guias/punto-de-estilo.json`).

## Párrafo para el prompt (pegar después del párrafo de punto de estilo)

```text
Estilo vigente (Tanda 03): la escena ocurre en un lugar concreto [LUGAR y sus dos anclas]; no dibujes arcos, pilares ni columnas genéricos, ni guirnaldas de papel picado colgadas: el papel picado está solo en la técnica de recorte y en los calados de telas y cerámica. De las cartas de estilo adjuntas toma solo el acabado de papel, no su escenario. Una familia de color dominante, sin velo amarillo; fondos de color concreto, sin degradados ni halos. Rostros con formas simples. Materiales como tierra, ceniza o escarcha agrupados en formas grandes.
[Mazo del ánima] Si aparece una persona, es una figura simplificada y genérica que no es ningún investigador concreto: rasgos simples, ropa sencilla en los colores de la escena, sin la flor naranja de Inés, el chaleco verde de Rafael, el sarape de Tomás, el rebozo de Amalia ni el abrigo del Padre Mateo.
[Mazo de investigadores] El investigador conserva su identidad y su tono de piel del retrato adjunto; la luz no la blanquea ni la amarillea.
```
