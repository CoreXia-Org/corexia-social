# Revisión antes de publicar

La hace un **revisor independiente**: un subagente si el entorno lo permite (pásale solo `publicacion.json`, la vista previa y este archivo, sin el razonamiento de quien lo redactó). Si no hay subagentes, haz una pasada nueva leyendo como si fuera de otra persona. El revisor señala problemas; quien redactó los corrige.

## 1. Automática (bloqueante)
`python scripts/revisar.py publicacion.json` → si hay ERRORES, corrige y repite.

## 2. Manual (el revisor responde a cada punto con OK o el problema concreto)
**Veracidad**
- Cada cifra de los AVISOS está en `marca.md` o tiene fuente verificada. Si no, fuera.
- Nada de promesas que Corexia no puede garantizar («nº 1 asegurado», «resultados en 1 semana»).

**Tono Corexia**
- Directo, cercano, sin humo ni superlativos vacíos («revolucionario», «el mejor»).
- El mito se usa para desmontarlo, nunca como afirmación propia.
- Sin tecnicismos sin explicar. Sin atacar ni nombrar competidores.

**Gancho y CTA**
- La portada se entiende en 2 segundos y da ganas de deslizar.
- Una idea por slide; la historia avanza (problema → realidad → qué hacer → Corexia → CTA).
- Un solo CTA claro; misma palabra en slide final y caption.

**Diseño (mirar `*-preview.jpg` y cada PNG que dé dudas)**
- Ningún texto cortado, desbordado ni pegado al pie.
- Sin palabras sueltas en la última línea de títulos (mete `\n`).
- Degradado `[ ]` como mucho en un sitio por slide.
- Numeración y orden correctos; la slide CTA lleva el logo.
- Carrusel con al menos 2 slides visuales y sin bloques largos de texto. Imagen única: se entiende sola en 2 segundos.
- Maqueta de Google: solo el cliente real tiene nombre; ningún competidor.

**Por red**
- Instagram/Facebook: caption que se entiende sin ver las slides; primera línea = gancho.
- Google Business: informativo, sin teléfono ni hashtags, termina con corexia.es.
- LinkedIn: tono profesional, aporta criterio (no copia el caption), título del PDF ≤ 60 caracteres.

**Lengua**
- Ortografía, tildes, signos de apertura (¿ ¡), comillas «», espacio antes de % (14 %).

## 3. Resultado
- Todo OK → publicar.
- Problemas → corregir, volver a renderizar y repetir la revisión. **Máximo 2 rondas.**
- Si tras 2 rondas sigue habiendo un problema bloqueante → programar en Metricool con `"draft": true`, no publicar, y explicar en el resumen qué falla.
- Incluye en el resumen final una línea por ronda: qué se corrigió.
