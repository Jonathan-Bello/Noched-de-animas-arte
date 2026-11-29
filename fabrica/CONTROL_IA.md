# Control de calidad para arte hecho con IA

Lo que suele fallar al generar con ChatGPT (u otra IA de imagen), cómo se nota y qué hace la fábrica para evitarlo. Claude revisa cada propuesta con esta lista antes de mostrársela a Jonathan.

## Problemas y prevención

| Problema | Cómo se nota | Prevención | Si aparece |
|---|---|---|---|
| **Deriva de estilo** | Cada versión se ve un poco más lisa, brillante o «de IA» que la anterior | Comparar con el arte aprobado y, para un retoque, con el máster elegido | Mantener la base y limitar el cambio al área seleccionada |
| **Deriva de identidad** | El personaje ya no se parece a la persona real | Ficha con rasgos fijos (cara, pelo, lentes, ropa) y la ilustración de identidad aprobada como referencia | Pedir solo «recupera el rostro de la referencia», sin cambiar nada más |
| **Texto deformado** | Letras inventadas, palabras mal escritas | La IA nunca escribe texto: el título y la leyenda los pone la plantilla | Pedir la misma imagen sin texto |
| **Marco deformado** | Grecas, esquinas o franjas distintas a las del mazo | La IA no dibuja el marco: genera solo la ilustración | Recortar el marco o regenerar sin él |
| **Arte cortado** | El fondo termina en franjas lisas o una superficie acaba abruptamente | Continuar el escenario y la textura hasta los bordes y centrar la acción | Comprobar el máster entero y superponer el montaje en una copia |
| **Manos y anatomía** | Dedos de más, manos fundidas con objetos | Revisar manos siempre; pedir manos en poses simples | Corregir solo la mano, con edición local |
| **Fotorrealismo** | Piel con poros, metal cromado, reflejos blancos, profundidad de cámara | Bloque de estilo fijo y lista de «evitar» en cada pedido | Pedir «menos fotográfico, más ilustración del mazo» señalando la referencia |
| **Aplanado** | Todo liso, sin tonos medios ni textura, como póster vectorial | El bloque de estilo pide volumen moderado y grano de impresión | Señalar la referencia y pedir el volumen de esa carta |
| **Elementos inventados** | Aparecen objetos, símbolos o personajes que no pidió la ficha | La ficha dice qué debe verse y qué no | Pedir que quite ese elemento concreto |
| **Símbolos ajenos** | Cruces, estrellas o letras que cambian el significado (pentagramas, ouija con letras raras) | La ficha describe el símbolo exacto y su orden | Revisar el símbolo letra por letra |
| **Proporción equivocada** | Imagen cuadrada o horizontal | Pedir siempre vertical 2:3 (1024 × 1536) | Regenerar con la proporción correcta, no recortar |
| **Resolución baja** | Menos de 1024 × 1536, o escalada y borrosa | Pedir la resolución máxima vertical | Regenerar; nunca agrandar una imagen chica |
| **Colores fuera de paleta** | Neón, saturación extrema, grises fríos | La paleta del mazo está en el bloque de estilo | Pedir la paleta de la referencia |
| **Inconsistencia entre cartas de una familia** | Una herramienta se ve más detallada o con otra luz que las demás | Referencias de la misma familia en cada pedido | Comparar lado a lado con la familia antes de aprobar |
| **Contenido sensible** | Rostros de personas reales en lugares públicos sin permiso | Solo personas que dieron permiso; las fotos no se suben | No aprobar hasta tener el permiso |

## Contraste de acabado

Aplicar los [límites visuales](../.agents/skills/fabrica-cartas-animas/referencias/estilo-simple.md) y registrarlos en el control del tiraje. Comparar cada variante con sus adjuntos aprobados a 58 × 88 mm y ampliada. Indicar en qué zona aparece la desviación: protagonista, aparato o fondo.

Para Kit de campo, i08 e i06 son las referencias de acabado en la prueba. La silueta y las capas de color deben dar forma al maletín o morral. Cada instrumento se reconoce por su silueta y uno o dos rasgos simples. El cuero, el terciopelo y el molcajete se distinguen por sus formas y colores. La revisión debe detectar si aparecen poros, costuras punteadas, reflejos de catálogo o azulejos en perspectiva. Conservar los elementos de la escena y corregir únicamente la representación que se desvió.

## Revisión técnica (antes de mostrar a Jonathan)

- [ ] Vertical, 2:3, al menos 1024 × 1536 px
- [ ] Sin texto, letras ni marco dibujado por la IA
- [ ] Lienzo completo con escenario continuo hasta los cuatro bordes
- [ ] Título y leyenda superpuestos solo en la prueba de montaje, con la acción principal legible
- [ ] Manos, caras y anatomía correctas
- [ ] Rostro igual a la identidad aprobada (si es un personaje)
- [ ] Paleta, textura y volumen como las referencias de su familia
- [ ] Sin brillos, cromados, poros ni profundidad de cámara
- [ ] Solo los elementos que pide la ficha
- [ ] Origen, trayectoria y destino de cada efecto alineados; en UV, lente frontal, eje del cuerpo, haz y huellas
- [ ] En un retoque, píxeles idénticos fuera de la máscara y parche con grano y color de la base
- [ ] Prompt guardado junto a la imagen

- [ ] En herramientas, equipo físico y fenómeno identificables al tapar el título
- [ ] Modelo tecnológico contrastado con su carta fuente y dummy contrastado con su aparición seleccionada, si aparece
- [ ] Materiales, planos y detalle comparados a tamaño de mesa según [Continuidad de las cartas](CONTINUIDAD.md)
- [ ] Aprobación de concepto distinguida de aprobación del dibujo

## Revisión de arte (Jonathan)

Se muestra en este orden:
1. La propuesta sola, junto a las cartas aprobadas que se usaron en el encargo.
2. La propuesta con el marco y el título, a tamaño real (58 × 88 mm).
3. Si es un personaje, junto a la identidad aprobada.

Jonathan responde una de tres:
- **Aprobada** como identidad, como escena o como carta terminada.
- **Corregir:** un cambio concreto.
- **Rechazada:** por qué, para que no se repita.
