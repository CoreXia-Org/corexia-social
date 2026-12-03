# Guía de ilustración de Corexia (variante «boceto»)

Ilustraciones vectoriales planas hechas en código (`assets/dibujos.js`, con rough.js sin rugosidad) para que todas las piezas compartan el mismo lenguaje visual. Son propias: no copies ilustraciones de otras cuentas ni de bancos de imágenes.

## Estilo
- **Vectorial plano y profesional:** línea limpia y uniforme (rough.js con roughness 0, juntas redondeadas), nada de trazo tembloroso, rayados ni aspecto de dibujo infantil. Sin 3D.
- **Relleno liso:** colores de marca planos; el volumen se sugiere con un tono más claro (solapas, brillo del pelo) o una sombra suave sin contorno (bajo la barbilla). El único degradado permitido dentro de un dibujo es el de la ropa (violeta→azul o cian→azul).
- **Mínimo:** cada objeto se reconoce en 1 segundo. Los detalles justos (pestañas y etiquetas en las carpetas, firma en el documento, aviso en el sobre).
- **Representativo:** objetos reales del día a día del cliente, no metáforas abstractas.
- **Línea:** tinta navy #0b1530, grosor visual constante de ~5 px a cualquier tamaño (el script lo calcula).

## Color (subconjunto de la marca)
| Uso | Color | Cómo |
|---|---|---|
| Contorno y texto | Navy #0b1530 | Trazo continuo |
| Principal | Violeta #7c5cf6 y azul #5b6cf6 | Relleno liso (ropa en degradado, carpetas, objetos clave) |
| Secundario | Cian #17b4f8 | Relleno liso (corbata, esfera del reloj, acentos) |
| Superficies grandes | Cian claro #d3effd | Sobres, bocadillos, nubes: evita bloques grandes de color saturado |
| Piel, papel, pantallas, camisa | Blanco #ffffff | Relleno liso, tapa lo que hay detrás |
| Acento puntual | Cian o violeta | Flechas, chispas, signos de interrogación, checks |

- Como mucho dos colores saturados por dibujo. Alterna violeta/azul y cian entre elementos vecinos.
- No hay versión oscura: la variante `boceto` es siempre sobre papel claro.

## Personajes
- **Proporciones:** busto (de pecho para arriba), adulto y profesional. Cabeza ≈ 1/3 de la figura, cuello con sombra suave, hombros redondeados.
- **Cara sobria:** ojos pequeños ovalados con párpado fino, cejas de un trazo (marcan la emoción), nariz de un trazo y boca corta. Nada de ojos grandes, muecas, mejillas ni dientes.
- **Pelo:** navy liso con un brillo azul. Cambia de forma entre personajes (corto con tupé, melena…).
- **Piel:** blanca; no se representa ningún tono de piel concreto.
- **Ropa:** americana con solapas en tono claro, camisa blanca y corbata cian para perfiles profesionales. Todos los bustos salen de la función común `busto()` para que sean coherentes.
- **Manos:** formas redondeadas tipo puño o manopla, como mucho un trazo de pliegue; nunca dedos separados. Nunca tapan ojos ni boca. Un brazo que cruza el cuerpo lleva un puño blanco de camisa para separarse del traje.
- **Diversidad:** alterna hombres y mujeres. En un carrusel con 2 o más personas no repitas siempre el mismo personaje.
- **Repertorio de poses y expresiones:**
  - `pensativo`: duda o problema; mirada hacia arriba, una ceja levantada, puño bajo la barbilla y burbuja de pensamiento con «?».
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

## Añadir un dibujo nuevo
1. Dibújalo en `assets/dibujos.js` dentro del lienzo 200×200, con los ayudantes `rel`/`liso` (relleno liso con contorno), `plano` (brillo o sombra sin contorno), `fino` (trazo fino), `grad` (degradado de la ropa) y `busto` (personajes).
2. Añade su nombre a `DIBUJOS` en `scripts/revisar.py` y a la lista de `SKILL.md`.
3. Renderiza una hoja de prueba a 330 px y a 200 px y comprueba que se reconoce en los dos tamaños.
