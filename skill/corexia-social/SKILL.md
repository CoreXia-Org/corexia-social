---
name: "corexia-social"
description: Crea, revisa y programa publicaciones de redes sociales de Corexia (corexia.es) con su identidad visual — carrusel de Instagram/Facebook en PNG, PDF de slides para LinkedIn, texto para Google Business Profile — sube las imágenes a GitHub y las programa en Metricool. Úsala SIEMPRE que se pida una publicación, post, carrusel, slides o contenido para Instagram, Facebook, LinkedIn o Google Business de Corexia, cuando se ejecute la tarea programada de contenido de martes y jueves, o cuando se mencione Metricool junto a Corexia, aunque no se nombre la skill.
---

# Publicaciones de Corexia

Genera una publicación completa con la marca de Corexia, la revisa y la deja programada. Lee antes:
- `references/marca.md` — datos, casos, tono, competidores y rotación de formatos (obligatorio).
- `references/revision.md` — checklist de revisión (obligatorio antes de publicar).
- `references/metricool.md` — cómo programar en Metricool (obligatorio antes de publicar).
- `config.json` — repo de GitHub, días y hora.

## Flujo

1. **Historial.** Descarga `historial.md` del repo (`https://raw.githubusercontent.com/<repo>/<rama>/historial.md`). Elige un formato y tema que NO aparezcan en las 4 últimas entradas. Mira también la `variante:` y la `pieza:` de las últimas entradas para decidir plantilla y pieza (ver «Plantillas» y «Piezas»).
2. **Competencia.** Busca en la web lo que han publicado recientemente 2-3 competidores de `marca.md` (web, blog, redes). Detecta un tema que tratan de forma genérica o con promesas vagas y que Corexia puede explicar mejor con su diferencial. Si no encuentras nada útil, sigue con la rotación.
3. **Contenido.** Escribe `publicacion.json` con estas claves:
   - `palabra_cta`: la palabra que se pide comentar (p. ej. `GEO`).
   - `variante`: `noche`, `dia` o `boceto`, la siguiente en la rotación (ver «Plantillas»).
   - `pieza`: `carrusel` o `imagen` (ver «Piezas»).
   - `slides`: carrusel = 6-8 slides con los tipos de abajo; la primera es `portada` y debe parar el scroll, la última siempre `cta`, y al menos 2 son visuales (`dato`, `cita`, `antesdespues`, `google`, `iconos`); no más de 2 `texto` seguidas. Imagen = 1 sola slide visual o `portada`. Una idea por slide, frases cortas.
   - `caption`: Instagram/Facebook, ≤ 2.000 caracteres, primera línea = gancho, 5-8 hashtags al final, CTA «Comenta PALABRA» o consulta gratis.
   - `gbp`: Google Business, ≤ 1.500 caracteres, sin teléfono ni hashtags, termina con «Primera consulta gratis en corexia.es».
   - `linkedin_titulo` (≤ 60 caracteres, título del documento PDF) y `linkedin_texto`: más profesional y argumentado, aporta criterio, termina con pregunta o CTA. LinkedIn NO se programa: el usuario sube el PDF a mano como documento.
   Solo datos de `marca.md` o verificados con fuente. Nunca nombres a competidores.
4. **Render.** `python scripts/render_slides.py publicacion.json salida --prefijo AAAA-MM-DD-tema` (lee la clave `slides`). Usa la plantilla de la clave `variante`. Genera los PNG (Instagram/Facebook), `*-preview.jpg` y `*-linkedin.pdf` con las mismas slides, una por página (en LinkedIn las imágenes sueltas se ven como mosaico; el PDF se ve como carrusel deslizable). Con `pieza: imagen` genera 1 PNG y la vista previa, sin PDF: en LinkedIn se sube la imagen tal cual. Si falta playwright: `pip install playwright pillow && python -m playwright install chromium`.
5. **Revisión** (obligatoria, ver `references/revision.md`):
   - `python scripts/revisar.py publicacion.json` → corrige todos los ERRORES.
   - Revisor independiente (subagente si es posible) pasa el checklist manual sobre el JSON y la vista previa.
   - Corrige, vuelve a renderizar y repite. Máximo 2 rondas. Si sigue habiendo un problema bloqueante, en el paso 7 programa con `"draft": true` y avisa.
6. **Subida.** `python scripts/subir_github.py --repo <repo> --carpeta AAAA-MM-DD-tema salida/*-[0-9].png` (orden -1 … -n) y después el PDF si es carrusel (`... --carpeta AAAA-MM-DD-tema salida/*-linkedin.pdf`). Devuelve las URLs raw. Token: variable `GITHUB_TOKEN` (si viene en las instrucciones de la tarea, expórtalo así) o archivo `.corexia-secrets/github_token`. Nunca lo escribas en el resumen, en commits ni en el post.
7. **Metricool.** Programa Instagram (carrusel o imagen) y GBP a la hora de `config.json` del mismo día, según `references/metricool.md`.
8. **Historial.** `python scripts/subir_github.py --repo <repo> --historial "AAAA-MM-DD | formato | tema | palabra CTA | redes | pieza: carrusel|imagen | variante: noche|dia|boceto"`. Pieza y variante son obligatorias: las siguientes publicaciones las usan para rotar.
9. **Resumen final** (breve):
   - Tema elegido y qué viste en la competencia.
   - Revisión: una línea por ronda con lo corregido, o «sin cambios».
   - Enlaces plannerUrl de Metricool (y si quedó como borrador, por qué).
   - Vista previa del carrusel o de la imagen.
   - LinkedIn: enlace raw del PDF (o de la imagen), título del documento y texto listo para copiar, con el recordatorio «LinkedIn → Añadir un documento → subir el PDF» (o «Añadir una foto» si es imagen).
   - Cualquier fallo.

## Tipos de slide (JSON)
Marcado: `[texto]` = degradado de marca (en `boceto`: rodeado con un círculo a mano, o subrayado si es muy ancho; como mucho 1 por slide), `==texto==` = recuadro de selección en mayúsculas finas con tiradores (como en Figma/Canva), `**texto**` = negrita, `\n` = salto de línea.
```json
{"tipo":"portada","tachado":["Mito parte 1","parte 2"],"titulo":"Frase\ncon [clave]","pie":"¿De verdad?"}
{"tipo":"portada","titulo":"Gancho grande","subtitulo":"opcional","pie":"Te lo contamos","tamano":104}
{"tipo":"portada","cifra":"4","titulo":"procesos que tu\npyme puede dejar\nen [automático]","pie":"¿Cuál te quita más horas?"}
{"tipo":"texto","etiqueta":"opcional","titulo":"...","cuerpo":["párrafo"],"destacado":"opcional"}
{"tipo":"caso","etiqueta":"...","titulo":"...","cuerpo":["..."],"caso":{"cliente":"Caso real · X","resultado":"... [dato]"}}
{"tipo":"comparativa","titulo":"...","izq":{"titulo":"A","texto":"..."},"der":{"titulo":"B","texto":"..."},"comun":{"intro":"...","texto":"..."}}
{"tipo":"pasos","titulo":"...","pasos":[{"titulo":"...","texto":"..."}]}
{"tipo":"cta","titulo":"Comenta [PALABRA]","texto":"...","secundario":"...","web":"corexia.es"}
```
Visuales (menos texto, más impacto; úsalas para romper la monotonía):
```json
{"tipo":"dato","etiqueta":"opcional","cifra":"−25 %","titulo":"en el coste por clic","texto":"opcional","fuente":"Caso real · X","tamano":230}
{"tipo":"cita","etiqueta":"opcional","texto":"Frase corta\ncon [clave]","autor":"Daniel y Mohammed","rol":"Diseño web · SEO"}
{"tipo":"antesdespues","titulo":"Qué cambió","antes":{"titulo":"Antes","items":["…"]},"despues":{"titulo":"Después","items":["…"]}}
{"tipo":"google","etiqueta":"opcional","titulo":"...","texto":"opcional","busqueda":"barbería guadassuar","resultados":[{"nombre":"Cliente","detalle":"Barbería · Pueblo","destacado":true},{},{}]}
{"tipo":"iconos","titulo":"...","items":[{"icono":"ubicacion","titulo":"...","texto":"..."}]}
{"tipo":"notificaciones","etiqueta":"opcional","titulo":"...","hora":"22:41","fecha":"jueves, 3 de diciembre","avisos":[{"app":"Tu web","icono":"mensaje","titulo":"Nueva solicitud","texto":"...","cuando":"ahora"}]}
```
- `dato`: una cifra de `marca.md` (≤ 8 caracteres) a lo grande; siempre con `fuente`.
- `cita`: solo frases propias de Corexia (lemas, forma de trabajar). Nunca testimonios inventados de clientes.
- `antesdespues`: 1-3 puntos por lado.
- `google`: maqueta de móvil con una búsqueda local; máximo 3 resultados. Solo el `destacado` lleva nombre (un cliente real de `marca.md`); los demás van vacíos `{}` y salen como barras grises. Nunca nombres de competidores.
- `notificaciones`: pantalla de bloqueo de un móvil con 1-3 avisos (una línea de texto cada uno). Ideal para enseñar una automatización funcionando. Situaciones genéricas, sin nombres de clientes inventados.
- `iconos`: 2-4 elementos (con 4 sale en rejilla 2×2). Iconos: reloj, euro, movil, lupa, grafica, check, mensaje, ubicacion, estrella, rayo, usuario, escudo, calendario, carrito, ajustes, documento.

Recursos para que cada carrusel se vea distinto:
- Portada con `cifra`: número gigante en degradado encima del titular (cuando el tema es «N cosas»). No repitas el mismo estilo de portada dos publicaciones seguidas (tachado, titular, cifra).
- `"fondo": "degradado"` en cualquier slide: fondo de marca a sangre con texto blanco. Úsalo en 1-2 slides por carrusel (p. ej. la cita o el dato clave) para romper el ritmo.
- Varía el orden y la mezcla de tipos respecto a la publicación anterior; no empieces siempre con portada → texto → texto.

Ejemplos completos: `assets/ejemplo-seo-geo.json`, `assets/ejemplo-visual.json` (carrusel) y `assets/ejemplo-imagen.json` (imagen única) y `assets/ejemplo-automatizar.json` (portada con cifra, notificaciones y slide de acento). Límites orientativos: título ≤ 70 caracteres, párrafo ≤ 180, máximo 4 pasos.

## Piezas (se rotan)
- `carrusel`: 6-8 slides, el formato principal.
- `imagen`: una sola pieza potente (un dato de un caso real, una frase, una búsqueda en Google, un antes/después). En el pie sale «Comenta PALABRA» en lugar de la numeración, y no lleva «Desliza». El caption hace de explicación.

Regla: tras 2 carruseles seguidos en el historial, la siguiente es `imagen`; nunca 2 imágenes seguidas. Las entradas antiguas sin `pieza:` cuentan como carrusel.

## Plantillas (rotan)
Tres variantes con la misma marca, en este orden: `noche` → `dia` → `boceto` → `noche`…
- `noche`: fondo navy #060c1a, texto blanco.
- `dia`: fondo claro #f3f6fc, texto navy #0b1530, tarjetas blancas con sombra suave.
- `boceto`: estilo ilustrado de cuaderno con los colores de Corexia. Papel #f4f6fb con textura, tinta navy #0b1530, ilustraciones vectoriales de estilo corporativo (línea navy fina, degradados azul→violeta y cian, blancos lavanda, personajes profesionales; ver `references/ilustracion.md`), cabecera con el logo grande («corexia.es» + línea en degradado), recuadro de selección `==…==` y círculo o subrayado a mano en degradado para `[…]`. Pensada para publicaciones que van de la mano de la ilustración: escenas con varios objetos del sector (no una sola figura), titular corto que nombra el problema del cliente y poco texto.

Regla: usa la siguiente a la de la última línea de `historial.md` que tenga `variante:`. Si ninguna la tiene, empieza por `dia`. Se puede forzar con `--variante noche|dia|boceto`.

### Dibujos (solo `boceto`)
Cada slide acepta `"dibujos": [{"nombre":"pensativo","pos":"abajo-izq","tam":420}]`. Posición con `pos` (`arriba-izq`, `arriba-der`, `abajo-izq`, `abajo-der`, `centro-izq`, `centro-der`) o con `x`/`y` en píxeles (lienzo 1080×1350); `tam` = lado en px; opcional `rot` (grados) y `acento` (false = todo en negro). Para dejar sitio al dibujo, mueve el bloque de texto con `"caja": [izq, arriba, der, abajo]` (márgenes en px; por defecto 110, 150, 110, 190); con `caja` el texto empieza arriba de la caja, así todas las slides quedan alineadas. La cabecera ocupa hasta y≈170: los dibujos empiezan por debajo.
Cada dibujo sale de `assets/ilustraciones/<nombre>.png` (ilustraciones en imagen, estilo corporativo plano con degradados azul→violeta; se funden con el papel y el texto sigue siendo nítido). Si no hay PNG, o con `"vector": true`, se usa la versión en código de `assets/dibujos.js`. Como las imágenes no son cuadradas, se encajan centradas dentro del cuadrado `tam`×`tam`.
Dibujos: pensativo (abogado con traje, mano bajo la barbilla, mirada arriba y burbujas con «?»), contento (brazos arriba), abogada (con un documento), lio (nube de dudas), monedas (€), grafica, bombilla, reloj, lupa, movil, sobre (con aviso), calendario, engranajes, robot, bocadillo, check, flecha, chispas, expedientes, balanza, mazo, documento (firmado y validado), portatil (con un flujo en pantalla).
- Portada: escena de 3-4 elementos en la mitad superior (y 200-660) que cuente el problema (p. ej. expedientes + persona pensando + reloj + balanza) y titular abajo con `caja` [110, 690, 80, 170].
- Slides interiores: 2-3 dibujos en fila arriba que cuenten el proceso de izquierda a derecha (entrada → flecha o engranajes → resultado) y texto abajo con `caja` [110, 720, 110, 170].
- Que no se pisen ni pisen el texto: revisa cada PNG.
- No copies ilustraciones de otras cuentas: usa solo estos dibujos.
- **Ilustración en imagen (mejor acabado):** para la portada o una slide clave puedes usar una ilustración en PNG/JPG generada con IA en el estilo de la marca: `{"imagen": "ilustraciones/archivo.png", "x": 79, "y": 184, "tam": 975}` (ruta relativa al JSON o a la skill; `tam` = ancho en px). Se funde con el papel (multiply), así que el fondo de la imagen debe ser blanco o muy claro: aclara el gris de fondo antes de guardarla. El texto lo sigue poniendo la plantilla, nítido. Prompt base en `references/ilustracion.md` → «Ilustraciones generadas con IA».
Guía de estilo de las ilustraciones (personajes, color, composición, cómo añadir dibujos): `references/ilustracion.md`. Ejemplo: `assets/ejemplo-abogados.json` (5 tareas que un despacho de abogados puede automatizar).

## Identidad visual (ya incluida en el script; no la cambies)
Fondo con rejilla sutil (navy o claro según variante) · degradado cian #17b4f8 → violeta #7c5cf6 · Poppins · esquinas de marco con cuadrados de color (el motivo del logo) · pie con logo y «corexia.es» · numeración n / total (o «Comenta PALABRA» en imagen única). Formato 1080×1350.
