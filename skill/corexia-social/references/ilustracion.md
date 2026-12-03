# Guía de ilustración de Corexia (variante «boceto»)

Ilustraciones hechas a mano en código (`assets/dibujos.js`, con rough.js) para que todas las piezas compartan el mismo lenguaje visual. Son propias: no copies ilustraciones de otras cuentas ni de bancos de imágenes.

## Estilo
- **Orgánico y a mano:** trazo ligeramente irregular (roughness 1.1, un solo trazo, sin doble línea). Nada de geometría perfecta ni de 3D.
- **Plano con textura:** 2D, sin sombras ni degradados dentro del dibujo. El volumen se sugiere con rellenos rayados.
- **Mínimo:** cada objeto se reconoce en 1 segundo. Los detalles justos (pestañas en las carpetas, firma en el documento, aviso en el sobre).
- **Representativo:** objetos reales del día a día del cliente, no metáforas abstractas.
- **Línea:** tinta navy #0b1530, grosor visual constante de ~5 px a cualquier tamaño (el script lo calcula), extremos redondeados.

## Color (subconjunto de la marca)
| Uso | Color | Cómo |
|---|---|---|
| Contorno y texto | Navy #0b1530 | Trazo continuo |
| Principal | Cian #17b4f8 | Relleno rayado (ropa, pantallas, objetos clave) |
| Secundario | Violeta #7c5cf6 | Relleno rayado (contraste con el cian, acentos) |
| Piel, papel, pantallas | Papel #f4f6fb | Relleno liso, tapa lo que hay detrás |
| Acento puntual | Cian o violeta | Flechas, chispas, signos de interrogación, checks |

- Como mucho dos colores de relleno por dibujo. Alterna cian y violeta entre elementos vecinos.
- Sin degradados dentro de los dibujos: el degradado de marca solo va en el texto (círculo o subrayado de `[…]`, recuadro `==…==`, línea de la cabecera).
- No hay versión oscura: la variante `boceto` es siempre sobre papel claro.

## Personajes
- **Proporciones:** busto (de pecho para arriba). Cabeza ≈ 1/3 de la figura, cuello visible y hombros redondeados.
- **Cara:** ojos de punto, cejas de un trazo (marcan la emoción), nariz de un trazo y boca simple. Sin pestañas, mejillas ni dientes.
- **Pelo:** tinta rayada densa. Cambia de forma entre personajes (corto, melena…).
- **Piel:** color papel; no se representa ningún tono de piel concreto.
- **Ropa:** rayado en cian o violeta. Traje con corbata o americana con solapas para perfiles profesionales.
- **Manos:** formas simples. Si la mano es protagonista (p. ej. un puño), marca los dedos doblados con 3 pliegues y el pulgar por encima; si no, basta un óvalo. Nunca tapan ojos ni boca. Un brazo que cruza el cuerpo lleva relleno de papel debajo y el rayado en otro ángulo para separarse de la ropa.
- **Diversidad:** alterna hombres y mujeres. En un carrusel con 2 o más personas no repitas siempre el mismo personaje.
- **Repertorio de poses y expresiones:**
  - `pensativo`: duda o problema; cabeza ladeada, mirada hacia arriba, una ceja levantada, puño de frente bajo la barbilla con los dedos doblados marcados y el brazo en diagonal sin tapar la corbata y burbujas de pensamiento con «?».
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
- **Tamaños:** escena 300-400 px por elemento; proceso 220-360 px; de apoyo 160-280 px. Por debajo de 160 px el rayado se empasta.
- **Rejilla:** respeta los márgenes de 60-110 px y la cabecera (hasta y≈170). Deja ≥ 30 px entre dibujos y ≥ 40 px hasta el texto.
- **Accesibilidad:** la información nunca va solo en el dibujo. El texto de la slide y el `mediaAltText` de Metricool deben contar lo mismo.
- **Revisión:** mira cada PNG a tamaño real. Ningún dibujo puede cortarse, solaparse con otro ni pisar texto.

## Añadir un dibujo nuevo
1. Dibújalo en `assets/dibujos.js` dentro del lienzo 200×200, con los ayudantes `rel` (rayado), `liso` (relleno) y `fino` (trazo fino).
2. Añade su nombre a `DIBUJOS` en `scripts/revisar.py` y a la lista de `SKILL.md`.
3. Renderiza una hoja de prueba a 330 px y a 200 px y comprueba que se reconoce en los dos tamaños.
