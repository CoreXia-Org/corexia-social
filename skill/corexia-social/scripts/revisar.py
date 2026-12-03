#!/usr/bin/env python3
"""Comprobaciones automáticas de una publicación de Corexia antes de publicar.

Uso: python revisar.py publicacion.json
publicacion.json = {"palabra_cta": "GEO", "slides": [...], "caption": "...", "gbp": "...",
                    "linkedin_titulo": "...", "linkedin_texto": "..."}
Sale con código 1 si hay ERRORES (bloquean la publicación). Los AVISOS los revisa el revisor a mano.
"""
import json, re, sys
from pathlib import Path

COMPETIDORES = ["xufa", "impala seo", "idital", "agenciaseo", "kupakia", "softalian", "daimako", "expiey",
                "tandem", "nereida", "seoinnova", "webpositer", "aznar ortega", "unetcom", "fábrica del seo",
                "fabrica del seo", "coodex", "adverbis"]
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
                out += [x] if isinstance(x, str) else [y for y in x.values() if isinstance(y, str)]
        elif isinstance(v, dict):
            out += [y for y in v.values() if isinstance(y, str)]
    return out


def main(path):
    p = json.loads(Path(path).read_text(encoding="utf-8"))
    E, A = [], []
    palabra = (p.get("palabra_cta") or "").strip()
    slides = p.get("slides", [])
    cap, gbp = p.get("caption", ""), p.get("gbp", "")
    lt, ltx = p.get("linkedin_titulo", ""), p.get("linkedin_texto", "")

    # Plantilla (se alterna noche / dia; ver SKILL.md)
    if p.get("variante") not in ("noche", "dia"):
        E.append("Falta la clave 'variante' o no es 'noche' ni 'dia' (alterna respecto a la última entrada de historial.md).")

    # Slides
    if not 6 <= len(slides) <= 8:
        E.append(f"El carrusel tiene {len(slides)} slides (deben ser 6-8).")
    if slides and slides[0].get("tipo") != "portada":
        E.append("La primera slide debe ser tipo 'portada'.")
    if slides and slides[-1].get("tipo") != "cta":
        E.append("La última slide debe ser tipo 'cta'.")
    for i, s in enumerate(slides, 1):
        if len(limpio(s.get("titulo", ""))) > 75:
            A.append(f"Slide {i}: título largo ({len(limpio(s['titulo']))} caracteres); ideal ≤ 70.")
        for c in s.get("cuerpo", []) or []:
            if len(limpio(c)) > 190:
                A.append(f"Slide {i}: párrafo de {len(limpio(c))} caracteres; ideal ≤ 180.")
        if len(s.get("pasos", []) or []) > 4:
            E.append(f"Slide {i}: más de 4 pasos.")

    # CTA coherente
    if palabra:
        cta_txt = " ".join(textos_slide(slides[-1])) if slides else ""
        if palabra.lower() not in cta_txt.lower():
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
