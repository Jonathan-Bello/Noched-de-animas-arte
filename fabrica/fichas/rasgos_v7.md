# Encargo · 8 ilustraciones de rasgos del ánima (v7)

**Estado:** ⬜ falta · **Ids:** `rasgo_rencorosa`, `rasgo_sombria`, `rasgo_implacable`, `rasgo_cazadora`, `rasgo_paciente`, `rasgo_constante`, `rasgo_enganosa`, `rasgo_mimico` · **Archivos:** `rasgo_<id>.png`
**Alcance:** solo la ilustración, sin marco, título, íconos ni texto (esta skill no monta la carta). Nada entra al canon sin aprobación explícita de Jonathan; las propuestas van a `fabrica/entrada/`.
**Contexto de reglas:** `fabrica/REGLAS_V7.md` y `fabrica/CARTAS_DEL_JUEGO.md`.

## Antes de generar
Consultar `guias/ESTILO_DE_CARTAS.md`, `guias/parametros_artisticos.json`, `guias/punto-de-estilo.json` y `.agents/skills/fabrica-cartas-animas/referencias/estilo-simple.md` y `fondos-casona.md`. El estilo no se describe aquí: se toma del repositorio y de las cartas aprobadas adjuntas (Identidades y Espantos, sobre todo «Ultraje espiritual»).

## El espíritu (común a las 8)
Un ánima genérica que cambia de postura y de entorno para dar a entender su rasgo: silueta ciruela oscuro, ojos crema luminosos, dedos largos con garras, la mitad inferior disuelta en humo translúcido rosa-malva. Es la única figura (nadie más en la escena, como en Identidades y Espantos). Mundo: La Casona, hacienda colonial mexicana de noche; luz cálida única y paleta acotada del estilo vigente. Sin naipes.

## Qué debe contar cada una (fondo y gesto)
| Id | Qué hace en el juego | Escena y fondo |
|---|---|---|
| `rasgo_rencorosa` | Cada muerte duele a todos y el ánima gana carta. | Ante una cama o catre vacío con una veladora apagada; el ánima inclinada sobre ella, rencor contenido. Dormitorio de la casona. |
| `rasgo_sombria` | Tras la primera muerte, su siguiente Cacería hiere a todos una vez. | Pasillo de arcos casi a oscuras; el ánima casi fundida con su propia sombra, una mano larga proyectada hacia delante. |
| `rasgo_implacable` | Tras la 2.ª evidencia, desgasta a todos cada turno. | Sala con un reloj de pared; el ánima erguida e inmóvil, un goteo constante (cera, agua) y el humo avanzando por el piso. |
| `rasgo_cazadora` | Tras la 2.ª evidencia, lanza una Cacería gratis contra el más débil. | Patio de noche con cempasúchil; el ánima agachada, de perfil, olfateando el rastro hacia una puerta entreabierta. |
| `rasgo_paciente` | Cada «Nada» le roba tiempo al equipo (descarta cartas). | Ánima sentada y quieta en una silla de mimbre en una sala vacía, manos entrelazadas, vela corta; calma que inquieta. |
| `rasgo_constante` | Tras el primer «Nada», el tiempo se agota a goteo. | Ánima junto a un reloj de arena o pared que deja caer polvo/pétalos; ritmo regular, un pétalo cae cada vez. |
| `rasgo_enganosa` | Habilidades falsas; cada revelación cuesta cordura. | Ánima con dos «rostros» sugeridos (su reflejo en un espejo no coincide con su postura), en una sala con espejo viejo. |
| `rasgo_mimico` | Una evidencia falsa en un sobre que responde «Sí». | Ánima imitando la pose de un objeto de la casona (maniquí, abrigo en perchero) en un cuarto de estudio; difícil distinguir lo real de lo copiado. |

## Prompt maestro (para ChatGPT: genera las 8 de golpe)
> Consulta el repositorio de arte de Noche de Ánimas (`Jonathan-Bello/Noched-de-animas-arte`): guías de estilo, cartas aprobadas de Identidades y Espantos, y `fabrica/REGLAS_V7.md`. Genera **8 ilustraciones independientes**, una por rasgo del ánima, en formato vertical de carta, **sin marco, sin títulos, sin texto, sin íconos ni naipes**, que ocupen todo el lienzo de borde a borde. Entrega cada una como `rasgo_<id>.png` con los ids `rencorosa, sombria, implacable, cazadora, paciente, constante, enganosa, mimico`.
>
> Protagonista de las 8: el mismo espíritu genérico, como el del «Ultraje espiritual»: silueta ciruela oscuro, ojos crema luminosos, dedos largos con garras y la parte inferior disuelta en humo translúcido rosa-malva. Es la única figura en escena. Lo que cambia es su postura, el lugar de La Casona (hacienda colonial mexicana, de noche) y los detalles del entorno que expresan el rasgo. Una sola luz cálida por escena.
>
> Qué hace el rasgo en el juego y cómo se cuenta (usa la tabla de «Qué debe contar cada una» de `fabrica/fichas/rasgos_v7.md`): [pegar la tabla]. Las dos de cada familia (Primer golpe, Segunda evidencia, Reloj, Falsedades) deben leerse como hermanas y, aun así, distinguirse a primera vista a tamaño de carta (58 × 88 mm).

## Revisión pendiente (cuando lleguen las imágenes)
Lectura ciega a 58 × 88 mm, comprobar que nadie más aparece, sin texto ni marco, y que las hermanas se distinguen. Registrar la aprobación de Jonathan en `catalogo/aprobaciones.json` solo con sus palabras.
