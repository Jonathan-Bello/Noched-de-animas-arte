# Lectura del dibujo

## Preparación

Extraer de la descripción activa una observación que pueda comprobar un lector. Una herramienta puede pedir aparato e indicio; un espíritu puede pedir una acción de protección. Cuando una variante cambia el reparto o el contexto, preparar sus adjuntos por separado. Si una imagen cumple varias funciones, identificar cada rasgo y recortar la zona pertinente cuando lo demás pueda condicionar la pose. Conservar el frente entero como término de comparación del acabado.

Antes de la lectura, comprobar las [reglas por familia](familias.md): reparto, naipes y, en un Espanto, la paleta con `scripts/paleta_familia.py`. Una propuesta que las incumple no pasa al selector aunque se lea bien.

## Lectura en mesa

Revisar primero la ilustración entera, incluyendo los cuatro bordes. Confirmar que el escenario continúa y que mesas, paredes, suelo y cielo terminan de forma natural. Montar una copia con las bandas reales y hacer una primera lectura con título y leyenda ocultos, idealmente con otro lector que desconozca la ficha. Registrar literalmente qué reconoció primero y qué acción o relación entendió. Una lámpara y un medidor reconocibles por separado todavía pueden dejar ambiguo el vínculo pedido entre ambos. Si la observación falta, ajustar el tamaño relativo, la mirada o el contraste dentro del mismo guion.

Comparar después con una carta elegida al mismo tamaño. Comprobar una silueta, un plano de luz y las diferencias de material. Si la pieza parece saturada, distinguir entre elementos en competencia y exceso de microdetalle. Si quedó demasiado plana, recuperar el canto del objeto, las sombras de contacto y los tonos medios que se ven en la base. Reducir un objeto exigido por el guion o sustituirlo cambia el encargo editorial.

## Lectura ampliada

Seguir el hombro, la manga, el antebrazo, la muñeca, la palma y el pulgar hasta el punto de contacto. Localizar qué dedo se opone y qué parte soporta el peso. En un mueble inclinado, imaginarlo enderezado y verificar uniones de asiento, respaldo y patas. Revisar el resultado otra vez después de cada edición de la mano o del objeto.

Para una linterna, localizar el centro **del lente frontal**, prolongar el eje del cuerpo hacia ese extremo y seguir el centro del haz desde la abertura. La apertura del cono debe nacer en el lente y el eje debe llegar a las huellas. Para la UV, comprobar además que se lee hacia qué espacio oscuro continúa el rastro. Revisar la alineación con una guía dibujada en una copia temporal. Si el haz sale de un costado o apunta a otro destino, devolver la variante aunque el resto esté bien. Aplicar la misma lectura de origen, trayectoria y destino a una cámara o sonda, y de trayectoria y soporte a manos, mobiliario y adornos.

Comparar gesto, apoyos y distribución entre base y variante, también mentalmente en espejo. Una coincidencia exigida por la acción es válida. Si el gesto solo se explica por el retrato de referencia, volver a resolverlo desde el guion. Para una corrección localizada, preservar el encuadre de la pieza indicada por el autor.

## Prueba y registro

Desde la raíz del repositorio:

```sh
python3 .agents/skills/fabrica-cartas-animas/scripts/revisar.py ID --a A.png --b B.png --salida hoja.png --pdf prueba.pdf
```

Usar también el comando para comparar C y D pasando sus rutas. La simulación de impresión aplica corte, título y leyenda solo en la copia de prueba. El máster conserva el lienzo entero. Para una prueba física, imprimir al 100 % y medir la línea de 50 mm. Registrar por separado lectura digital y lectura en papel.

En calibración, puntuar de 0 a 2 lectura, construcción, acabado, identidad/modelo y composición/efecto. Usar 9/10 como objetivo interno. Un fallo crítico de anatomía, una escena equivocada o un elemento imprescindible cortado requiere otra iteración aunque la suma alcance el umbral. Registrar la zona, la corrección y la lectura posterior. Distinguir reproducción controlada de una base y transferencia a una escena nueva. Consultar el [ensayo documentado por tipo](../../../../fabrica/calibracion/2026-11-24.md).

Cuando hay varias fuentes próximas, sigue cada llama, humo o reflejo hasta su origen. Deja un espacio visible entre una llama y el humo de otro objeto si sus siluetas se leen como una sola emisión. En un retoque, comprueba este detalle a tamaño de carta y verifica la máscara contra la versión elegida.
