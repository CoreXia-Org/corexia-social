# Guía de ilustración de Corexia (variante «boceto»)

Ilustraciones vectoriales planas hechas en código (`assets/dibujos.js`: SVG directo y rough.js sin rugosidad) para que todas las piezas compartan el mismo lenguaje visual. Son propias: no copies ilustraciones de otras cuentas ni de bancos de imágenes.

## Estilo
- **Vectorial plano y profesional** (estilo ilustración corporativa): línea fina, limpia y uniforme con juntas redondeadas, esquinas redondeadas y nada de trazo tembloroso, rayados ni aspecto infantil. Sin 3D.
- **Relleno en degradado suave:** las piezas de color llevan un degradado de marca (azul→violeta o cian→azul); las superficies claras son blanco lavanda #f1f2fc. El volumen se sugiere con brillos blancos en los bordes (pelo, manga), solapas translúcidas y una sombra lavanda sin contorno bajo la barbilla.
- **Mínimo:** cada objeto se reconoce en 1 segundo. Los detalles justos (pestañas y etiquetas en las carpetas, firma en el documento, aviso en el sobre).
- **Representativo:** objetos reales del día a día del cliente, no metáforas abstractas.
- **Línea:** tinta navy #0b1530, grosor visual constante de ~3 px a cualquier tamaño (el script lo calcula).

## Color (subconjunto de la marca)
| Uso | Color | Cómo |
|---|---|---|
| Contorno y texto | Navy #0b1530 | Trazo continuo |
| Principal | Azul #4f6ef7 ↔ violeta #7c5cf6 | Degradado (ropa, carpetas, columna de la balanza, objetos clave) |
| Secundario | Cian #17b4f8 → azul | Corbata, aro del reloj, una carpeta de cada pila, acentos |
| Superficies grandes | Cian claro #d3effd | Sobres, bocadillos, nubes: evita bloques grandes de color saturado |
| Piel, papel, pantallas, etiquetas | Blanco lavanda #f1f2fc (camisa en blanco puro) | Relleno liso, tapa lo que hay detrás |
| Acento puntual | Cian o violeta | Flechas, chispas, signos de interrogación, checks |

- Como mucho dos colores saturados por dibujo. Alterna violeta/azul y cian entre elementos vecinos.
- No hay versión oscura: la variante `boceto` es siempre sobre papel claro.

## Personajes
- **Proporciones:** busto (de pecho para arriba), adulto y profesional. Cara ovalada con mandíbula, cuello con sombra suave y hombros rectos de americana (no una media cúpula).
- **Cara sobria:** ojos pequeños ovalados, cejas rectas de un trazo (marcan la emoción), nariz en «L» y boca corta. Nada de ojos grandes, muecas, mejillas ni dientes.
- **Pelo:** navy liso con un brillo blanco en el borde. Cambia de forma entre personajes (corto con tupé, melena…).
- **Piel:** blanco lavanda; no se representa ningún tono de piel concreto.
- **Ropa:** americana en degradado con solapas con muesca, camisa blanca y corbata cian para perfiles profesionales. Todos los personajes salen de la función común `persona()` (SVG directo) para que sean coherentes.
- **Manos:** formas simples y redondeadas (puño, pulgar apoyado en la mandíbula, mano sujetando un papel), con 1-2 trazos de pliegue. Nunca tapan ojos ni boca. Un brazo que cruza el cuerpo lleva un puño blanco de camisa y un brillo en la manga para separarse del traje.
- **Diversidad:** alterna hombres y mujeres. En un carrusel con 2 o más personas no repitas siempre el mismo personaje.
- **Repertorio de poses y expresiones:**
  - `pensativo`: duda o problema; mirada hacia arriba, una ceja levantada, mano en la barbilla y burbuja de pensamiento con «?».
  - `contento`: resultado conseguido; brazos arriba, ojos cerrados de alegría.
  - `abogada`: profesional en acción, con un documento en la mano.

Para crear un personaje nuevo, parte de uno existente y conserva el orden de capas: pelo de detrás → cuello → torso → cuello de la camisa → orejas → cabeza → pelo de delante → cara → brazos y manos.

## Tipos de ilustración
- **Escena de portada (hero):** 3-4 elementos que cuentan el problema (p. ej. expedientes + persona pensando + reloj + balanza), en la franja y 200-660.
- **Proceso (slides interiores):** 2-3 elementos en fila de izquierda a derecha: entrada → flecha o engranajes → resultado.
- **De apoyo (spot):** 1 dibujo pequeño (160-280 px) en una esquina libre, junto a un título o una lista.
- **CTA:** un personaje en positivo (`contento`, `abogada`) y un objeto del sector.

## Reglas de uso
- Usa ilustraciones cuando ayuden a entender un proceso o a reconocer el sector. No las uses para rellenar huecos ni encima del texto.
- **Tamaños:** escena 300-400 px por elemento; proceso 220-360 px; de apoyo 160-280 px. Por debajo de 160 px los detalles se pierden.
- **Rejilla:** respeta los márgenes de 60-110 px y la cabecera (hasta y≈170). Deja ≥ 30 px entre dibujos y ≥ 40 px hasta el texto.
- **Accesibilidad:** la información nunca va solo en el dibujo. El texto de la slide y el `mediaAltText` de Metricool deben contar lo mismo.
- **Revisión:** mira cada PNG a tamaño real. Ningún dibujo puede cortarse, solaparse con otro ni pisar texto.

## Librería en imagen (prioritaria)
`assets/ilustraciones/<nombre>.png` contiene la versión final de cada dibujo, recortada de una hoja generada con IA en este estilo. Es la referencia visual: cualquier dibujo nuevo debe parecerse a estos (línea navy fina, degradados azul→violeta, blancos lavanda, personajes con traje y cara sobria). `assets/dibujos.js` queda como respaldo vectorial.

## Añadir un dibujo nuevo
1. **Preferido:** genera una hoja con el prompt base de abajo (fondo liso, nombre de cada dibujo escrito debajo a la derecha, rejilla regular), recórtala con `python3 scripts/cortar_hoja.py hoja.png assets/ilustraciones --ancho <px por columna> --filas <bordes y> --nombres a,b,c` y revisa cada PNG (sin restos de texto ni de dibujos vecinos).
1. **Respaldo en código:** dibújalo en `assets/dibujos.js` dentro del lienzo 200×200, con los ayudantes `rel` (relleno en degradado de marca), `liso` (relleno liso), `plano` (brillo o sombra sin contorno), `fino` (trazo fino), `grad`/`gradId` (degradados), `svgRaw` (SVG directo para piezas con curvas y esquinas redondeadas) y `persona` (personajes).
2. Añade su nombre a `DIBUJOS` en `scripts/revisar.py` y a la lista de `SKILL.md`.
3. Renderiza una hoja de prueba a 330 px y a 200 px y comprueba que se reconoce en los dos tamaños.

## Ilustraciones generadas con IA (acabado de portada)
Los dibujos en código sirven para slides interiores y piezas rápidas. Para la portada o una escena clave, el mejor acabado es una ilustración generada con IA en este mismo estilo y colocada con `"imagen"` (ver SKILL.md). Ejemplo: `assets/ilustraciones/despacho-portada.png`.

Prompt base (cambia solo la escena):
> Ilustración vectorial plana estilo corporativo, línea navy fina y uniforme (#0b1530), rellenos con degradado suave de azul #4f6ef7 a violeta #7c5cf6 y acentos cian #17b4f8, blancos lavanda, esquinas redondeadas, sin sombras ni texturas, fondo blanco liso, sin texto. Escena: [p. ej. un abogado con traje pensando con la mano en la barbilla y un bocadillo con «?», a la izquierda una pila de carpetas archivadoras, a la derecha un reloj de pared y una balanza de la justicia]. Composición horizontal, elementos separados, mucho aire.

Después: recorta la escena, aclara el fondo a blanco (o casi) y guárdala en `assets/ilustraciones/`. Revisa que no haya texto inventado, manos deformes ni logos de terceros.
