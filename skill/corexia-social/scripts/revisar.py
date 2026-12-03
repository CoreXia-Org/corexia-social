#!/usr/bin/env python3
"""Comprobaciones automáticas de una publicación de Corexia antes de publicar.

Uso: python revisar.py publicacion.json
publicacion.json = {"variante": "noche|dia", "pieza": "carrusel|imagen", "palabra_cta": "GEO", "slides": [...], "caption": "...", "gbp": "...",
                    "linkedin_titulo": "...", "linkedin_texto": "..."}
Sale con código 1 si hay ERRORES (bloquean la publicación). Los AVISOS los revisa el revisor a mano.
"""
import json, re, sys
from pathlib import Path

COMPETIDORES = ["xufa", "impala seo", "idital", "agenciaseo", "kupakia", "softalian", "daimako", "expiey",
                "tandem", "nereida", "seoinnova", "webpositer", "aznar ortega", "unetcom", "fábrica del seo",
                "fabrica del seo", "coodex", "adverbis"]
VISUALES = ("dato", "cita", "antesdespues", "google", "iconos", "notificaciones")
ICONOS = ("reloj", "euro", "movil", "lupa", "grafica", "check", "mensaje", "ubicacion", "estrella", "rayo",
          "usuario", "escudo", "calendario", "carrito", "ajustes", "documento")  # mismos que render_slides.py
DIBUJOS = ("pensativo", "contento", "lio", "monedas", "grafica", "bombilla", "reloj", "lupa", "movil", "sobre",
           "calendario", "engranajes", "robot", "bocadillo", "check", "flecha", "chispas",
           "expedientes", "balanza", "mazo", "documento", "portatil", "abogada")  # mismos que assets/dibujos.js
ILUS = Path(__file__).resolve().parent.parent / "assets" / "ilustraciones"  # PNG por dibujo (tienen prioridad)
RELLENO = ["lorem", "todo:", "xxx", "[palabra]", "palabra_cta", "tu-usuario", "pendiente"]
TEL = re.compile(r"(\+34[\s-]?)?\b[6789]\d{2}[\s.-]?\d{2,3}[\s.-]?\d{2,3}[\s.-]?\d{0,3}\b")


def limpio(t):
    return re.sub(r"\*\*|\[|\]", "", t or "").replace("\n", " ")


def textos_slide(s):
    out = []
    for k, v in s.items():
        if k in ("tipo", "tamano"):
            continue
        if isinstance(v, str):
            out.append(v)
        elif isinstance(v, list):
            for x in v:
                out += [x] if isinstance(x, str) else [y for y in x.values() if isinstance(y, str)] if isinstance(x, dict) else []
        elif isinstance(v, dict):
            for y in v.values():
                out += [y] if isinstance(y, str) else [z for z in y if isinstance(z, str)] if isinstance(y, list) else []
    return out


def main(path):
    p = json.loads(Path(path).read_text(encoding="utf-8"))
    E, A = [], []
    palabra = (p.get("palabra_cta") or "").strip()
    slides = p.get("slides", [])
    cap, gbp = p.get("caption", ""), p.get("gbp", "")
    lt, ltx = p.get("linkedin_titulo", ""), p.get("linkedin_texto", "")

    # Plantilla (se alterna noche / dia; ver SKILL.md)
    variante = p.get("variante")
    if variante not in ("noche", "dia", "boceto"):
        E.append("Falta la clave 'variante' o no es 'noche', 'dia' ni 'boceto' (rota respecto a la última entrada de historial.md).")

    # Pieza y slides
    pieza = p.get("pieza", "carrusel")
    if pieza not in ("carrusel", "imagen"):
        E.append("'pieza' debe ser 'carrusel' o 'imagen'.")
    tipos = [s.get("tipo") for s in slides]
    if pieza == "imagen":
        if len(slides) != 1:
            E.append(f"Una imagen única lleva 1 slide (hay {len(slides)}).")
        elif tipos[0] not in VISUALES + ("portada",):
            E.append(f"La imagen única debe ser 'portada' o visual ({', '.join(VISUALES)}), no '{tipos[0]}'.")
    else:
        if not 6 <= len(slides) <= 8:
            E.append(f"El carrusel tiene {len(slides)} slides (deben ser 6-8).")
        if slides and tipos[0] != "portada":
            E.append("La primera slide debe ser tipo 'portada'.")
        if slides and tipos[-1] != "cta":
            E.append("La última slide debe ser tipo 'cta'.")
        nv = sum(s.get("tipo") in VISUALES or bool(s.get("dibujos")) for s in slides)
        if nv < 2:
            E.append(f"El carrusel tiene {nv} slides visuales; mínimo 2 de: {', '.join(VISUALES)}.")
        nacc = sum(s.get("fondo") == "degradado" for s in slides)
        if nacc > 2:
            A.append(f"{nacc} slides con fondo degradado; úsalo en 1-2 como mucho para que destaque.")
        racha = max((len(m) for m in re.findall(r"t+", "".join("t" if s.get("tipo") == "texto" and not s.get("dibujos") else "x" for s in slides))), default=0)
        if racha > 2:
            A.append(f"Hay {racha} slides 'texto' seguidas; intercala una visual.")
    for i, s in enumerate(slides, 1):
        if len(limpio(s.get("titulo", ""))) > 75:
            A.append(f"Slide {i}: título largo ({len(limpio(s['titulo']))} caracteres); ideal ≤ 70.")
        for c in s.get("cuerpo", []) or []:
            if len(limpio(c)) > 190:
                A.append(f"Slide {i}: párrafo de {len(limpio(c))} caracteres; ideal ≤ 180.")
        if len(s.get("pasos", []) or []) > 4:
            E.append(f"Slide {i}: más de 4 pasos.")
        if s.get("tipo") == "iconos":
            its = s.get("items", [])
            if not 2 <= len(its) <= 4:
                E.append(f"Slide {i}: 'iconos' lleva 2-4 elementos.")
            for x in its:
                if x.get("icono") not in ICONOS:
                    E.append(f"Slide {i}: icono «{x.get('icono')}» no existe. Usa: {', '.join(ICONOS)}.")
        if s.get("tipo") == "antesdespues":
            for lado in ("antes", "despues"):
                if not 1 <= len((s.get(lado) or {}).get("items", [])) <= 3:
                    E.append(f"Slide {i}: '{lado}' lleva 1-3 puntos.")
        if s.get("tipo") == "google" and not all(isinstance(r, dict) for r in s.get("resultados", [])):
            E.append(f"Slide {i}: cada resultado de Google debe ser un objeto ({{}} si va vacío).")
        elif s.get("tipo") == "google":
            if not s.get("busqueda"):
                E.append(f"Slide {i}: falta 'busqueda'.")
            if len(s.get("resultados", [])) > 3:
                E.append(f"Slide {i}: máximo 3 resultados en la maqueta de Google.")
            if not any(r.get("destacado") for r in s.get("resultados", [])):
                A.append(f"Slide {i}: ningún resultado de Google está 'destacado'.")
            nombres = [r["nombre"] for r in s.get("resultados", []) if r.get("nombre") and not r.get("destacado")]
            if nombres:
                E.append(f"Slide {i}: resultados no destacados con nombre ({', '.join(nombres)}); déjalos vacíos {{}} (salen como barras grises).")
        if s.get("tipo") == "notificaciones":
            av = s.get("avisos", [])
            if not 1 <= len(av) <= 3:
                E.append(f"Slide {i}: 'notificaciones' lleva 1-3 avisos.")
            for x in av:
                if x.get("icono", "mensaje") not in ICONOS:
                    E.append(f"Slide {i}: icono «{x.get('icono')}» no existe.")
        for dj in s.get("dibujos", []) or []:
            if dj.get("imagen"):
                continue
            if dj.get("nombre") not in DIBUJOS and not (ILUS / f"{dj.get('nombre')}.png").exists():
                E.append(f"Slide {i}: dibujo «{dj.get('nombre')}» no existe. Usa: {', '.join(DIBUJOS)}.")
        if s.get("dibujos") and variante != "boceto":
            A.append(f"Slide {i}: 'dibujos' solo se ve bien en la variante 'boceto' (tinta negra).")
        if s.get("fondo") not in (None, "degradado"):
            E.append(f"Slide {i}: 'fondo' solo admite 'degradado'.")
        if s.get("tipo") == "dato" and not s.get("fuente"):
            E.append(f"Slide {i}: el 'dato' necesita 'fuente' (caso real o fuente verificada).")
        if s.get("tipo") == "dato" and len(limpio(s.get("cifra", ""))) > 8:
            A.append(f"Slide {i}: cifra «{s.get('cifra')}» larga; ideal ≤ 8 caracteres o baja 'tamano'.")

    # CTA coherente
    if palabra:
        cta_txt = " ".join(textos_slide(slides[-1])) if slides else ""
        if pieza != "imagen" and palabra.lower() not in cta_txt.lower():
            E.append(f"La palabra del CTA «{palabra}» no aparece en la última slide.")
        if palabra.lower() not in cap.lower():
            E.append(f"La palabra del CTA «{palabra}» no aparece en el caption.")

    # Caption
    if not cap.strip():
        E.append("Falta el caption.")
    if len(cap) > 2000:
        E.append(f"Caption de {len(cap)} caracteres (máx. 2.000).")
    nh = len(re.findall(r"#\w+", cap))
    if not 3 <= nh <= 10:
        A.append(f"El caption tiene {nh} hashtags (recomendado 5-8).")

    # Google Business
    if not gbp.strip():
        E.append("Falta el texto de Google Business.")
    if len(gbp) > 1500:
        E.append(f"Texto de GBP de {len(gbp)} caracteres (máx. 1.500).")
    if TEL.search(gbp):
        E.append("El texto de GBP parece contener un teléfono (Google lo rechaza).")
    if "#" in gbp:
        E.append("El texto de GBP contiene hashtags.")

    # LinkedIn
    if not lt.strip():
        E.append("Falta el título del documento de LinkedIn.")
    elif len(lt) > 60:
        E.append(f"Título de LinkedIn de {len(lt)} caracteres (máx. 60).")
    if not ltx.strip():
        E.append("Falta el texto de LinkedIn.")

    # Transversal
    todo = " ".join(sum((textos_slide(s) for s in slides), []) + [cap, gbp, lt, ltx])
    bajo = todo.lower()
    for c in COMPETIDORES:
        if re.search(rf"\b{re.escape(c)}\b", bajo):
            E.append(f"Se nombra a un competidor: «{c}».")
    for r in RELLENO:
        if r in bajo:
            E.append(f"Texto de relleno o marcador sin sustituir: «{r}».")
    cifras = sorted(set(re.findall(r"\d[\d.,]*\s?%?", limpio(todo))))
    if cifras:
        A.append("Cifras a verificar contra references/marca.md: " + ", ".join(c.strip() for c in cifras))

    print("ERRORES:" if E else "ERRORES: ninguno")
    for e in E:
        print(" -", e)
    print("AVISOS:" if A else "AVISOS: ninguno")
    for a in A:
        print(" -", a)
    sys.exit(1 if E else 0)


if __name__ == "__main__":
    main(sys.argv[1])
