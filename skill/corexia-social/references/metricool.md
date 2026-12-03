# Publicar en Metricool (conector MCP)

- blogId / brandId: 8183716 · zona horaria: Europe/Madrid
- Redes conectadas: Instagram (corexia.es) y Google Business Profile. Facebook NO está conectado: si getBrandSettings muestra facebookData, añádelo como provider con facebookData {"type":"POST"} y el mismo carrusel.
- Comprueba siempre getBrandSettings al empezar por si cambian las redes.
- Plan Free: máximo 20 posts programados al mes. Cada red cuenta. Con 2 días/semana × (IG + GBP) ≈ 17/mes. Si se añade Facebook se supera: avisa al usuario.

## Instagram (carrusel) — createScheduledPost
Un post con providers [{"network":"instagram"}], media = lista de URLs raw de GitHub EN ORDEN, text = caption.
```json
{"autoPublish":true,"descendants":[],"draft":false,"firstCommentText":"","hasNotReadNotes":false,
 "media":["https://raw.githubusercontent.com/.../1.png","..."],"mediaAltText":["alt slide 1","..."],
 "providers":[{"network":"instagram"}],
 "publicationDate":{"dateTime":"YYYY-MM-DDT12:00:00","timezone":"Europe/Madrid"},
 "shortener":false,"smartLinkData":{"ids":[]},"text":"CAPTION",
 "instagramData":{"type":"POST","collaborators":[],"isAiGenerated":false}}
```

Imagen única (`pieza: imagen`): mismo JSON con `media` de una sola URL y un solo `mediaAltText`.

## Google Business Profile — createScheduledPost aparte
providers [{"network":"gmb"}], gmbData {"type":"publication"}, media [] (o la portada como única imagen si se quiere), text ≤ 1.500 caracteres.
Reglas de Google: sin números de teléfono en el texto, sin hashtags, tono informativo, terminar con «Primera consulta gratis en corexia.es».

## Comprobaciones
- La fecha no puede estar en el pasado. Programa a las 12:00 del mismo día (la tarea corre antes).
- Si Metricool da error con la media, verifica que las URLs raw responden (curl -I) y reintenta una vez.
- Guarda el plannerUrl de cada post en el resumen final.
