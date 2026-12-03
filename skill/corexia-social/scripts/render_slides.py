#!/usr/bin/env python3
"""Renderiza un carrusel de Corexia (1080x1350 PNG) a partir de un JSON de slides.

Uso: python render_slides.py spec.json carpeta_salida [--prefijo nombre]
Marcado en textos: [texto] = degradado de marca, **texto** = negrita blanca, \n = salto.
Tipos de slide: portada, texto, caso, comparativa, pasos, cta (ver SKILL.md).
Variantes (clave "variante" del JSON o --variante): noche (fondo navy) y dia (fondo claro).
"""
import argparse, asyncio, base64, html, json, re, sys
from pathlib import Path

try:
    from playwright.async_api import async_playwright
except ImportError:
    sys.exit("Falta playwright: pip install playwright && python -m playwright install chromium")

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "assets" / "fonts"


def font_face():
    out = []
    for f, w in (("Regular", 400), ("Medium", 500), ("Bold", 700)):
        b64 = base64.b64encode((FONTS / f"Poppins-{f}.ttf").read_bytes()).decode()
        out.append(f"@font-face{{font-family:CxPoppins;font-weight:{w};src:url(data:font/ttf;base64,{b64})}}")
    return "".join(out)


def md(t):
    t = html.escape(t or "")
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"\[(.+?)\]", r'<span class="grad">\1</span>', t)
    return t.replace("\n", "<br>")


def logo(i, style=""):
    return f'''<svg viewBox="0 0 100 100" style="{style}"><defs><linearGradient id="g{i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#17b4f8"/><stop offset="1" stop-color="#7c5cf6"/></linearGradient></defs>
<g style="stroke:var(--ink)" stroke-width="5" fill="none"><path d="M6 24V6h24"/><path d="M70 6h24v18"/><path d="M6 76v18h24"/><path d="M94 76v18H70"/></g>
<rect x="4" y="4" width="6" height="6" fill="#17b4f8"/><rect x="90" y="4" width="6" height="6" fill="#7c5cf6"/><rect x="4" y="90" width="6" height="6" fill="#7c5cf6"/><rect x="90" y="90" width="6" height="6" fill="#17b4f8"/>
<g stroke="url(#g{i})" stroke-width="9" stroke-linecap="round"><line x1="22" y1="22" x2="78" y2="78"/><line x1="78" y1="22" x2="22" y2="78"/></g><circle cx="50" cy="50" r="4" style="fill:var(--dot)"/></svg>'''


# Paletas por variante. Marca común: degradado cian→violeta, Poppins, esquinas con cuadrados.
TEMAS = {
    "noche": {"bg": "#060c1a", "ink": "#fff", "text": "#c3cde2", "muted": "#8d9ab5", "soft": "#cfd8ec", "dot": "#e8f2ff",
              "grid": "rgba(90,120,210,.07)", "glow1": "rgba(40,90,230,.22)", "glow2": "rgba(124,92,246,.16)",
              "label": "#17b4f8", "violet": "#9a82ff", "card": "rgba(10,22,46,.7)", "cardb": "rgba(23,180,248,.35)",
              "col": "rgba(10,22,46,.75)", "colb": "rgba(120,150,220,.2)", "sharea": ".16", "shareb": ".2", "shadow": "none"},
    "dia": {"bg": "#f3f6fc", "ink": "#0b1530", "text": "#44506b", "muted": "#6b7690", "soft": "#24304d", "dot": "#0b1530",
            "grid": "rgba(40,70,160,.06)", "glow1": "rgba(23,180,248,.16)", "glow2": "rgba(124,92,246,.13)",
            "label": "#0a86c4", "violet": "#6a46f0", "card": "#fff", "cardb": "rgba(23,140,248,.35)",
            "col": "#fff", "colb": "rgba(40,70,160,.14)", "sharea": ".1", "shareb": ".14",
            "shadow": "0 18px 40px rgba(20,40,100,.08)"},
}


def tema_css(nombre):
    if nombre not in TEMAS:
        sys.exit(f"Variante desconocida: {nombre}. Usa: {', '.join(TEMAS)}")
    return ":root{" + "".join(f"--{k}:{v};" for k, v in TEMAS[nombre].items()) + "}"


CSS = '''
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:var(--bg);font-family:CxPoppins,Poppins,sans-serif;color:var(--ink);overflow:hidden;position:relative}
.bg{position:absolute;inset:0;background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:54px 54px}
.glow{position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,var(--glow1),transparent 65%);right:-300px;top:-250px}
.glow2{position:absolute;width:700px;height:700px;border-radius:50%;background:radial-gradient(circle,var(--glow2),transparent 65%);left:-260px;bottom:-200px}
.br{position:absolute;width:70px;height:70px;border-color:var(--ink);border-style:solid;opacity:.9}
.tl{left:48px;top:48px;border-width:5px 0 0 5px}.tr{right:48px;top:48px;border-width:5px 5px 0 0}
.bl{left:48px;bottom:48px;border-width:0 0 5px 5px}.brr{right:48px;bottom:48px;border-width:0 5px 5px 0}
.sq{position:absolute;width:12px;height:12px}
.c{position:absolute;left:110px;right:110px;top:150px;bottom:190px;display:flex;flex-direction:column;justify-content:center}
.foot{position:absolute;left:110px;right:110px;bottom:100px;display:flex;justify-content:space-between;align-items:center;font-size:24px;color:var(--muted)}
.foot .brand{display:flex;align-items:center;gap:14px;font-weight:500;color:var(--soft)}
.grad{background:linear-gradient(90deg,#17b4f8,#7c5cf6);-webkit-background-clip:text;background-clip:text;color:transparent}
h1{font-weight:700;line-height:1.04;letter-spacing:-2px}
h2{font-weight:700;font-size:66px;line-height:1.1;letter-spacing:-1.5px;margin-bottom:44px}
p{font-size:34px;line-height:1.5;color:var(--text)}
p b,h4 b{color:var(--ink);font-weight:700}
p+p{margin-top:22px}
.k{font-size:26px;color:var(--label);font-weight:500;margin-bottom:26px}
.rule{height:4px;width:120px;background:linear-gradient(90deg,#17b4f8,#7c5cf6);border-radius:2px;margin:40px 0}
.dest{color:var(--ink);font-weight:500}
.strike{position:relative;display:inline-block;color:var(--muted)}
.strike:after{content:"";position:absolute;left:-6px;right:-6px;top:54%;height:10px;background:#7c5cf6;border-radius:5px;transform:rotate(-3deg)}
.card{margin-top:56px;padding:40px 44px;border:2px solid var(--cardb);border-radius:22px;background:var(--card);box-shadow:var(--shadow)}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-bottom:40px}
.col{border-radius:22px;padding:38px 36px;background:var(--col);border:2px solid var(--colb);box-shadow:var(--shadow)}
.col h3{font-size:46px;font-weight:700;margin-bottom:14px}.col p{font-size:28px;line-height:1.45}
.share{border-radius:22px;padding:38px 40px;background:linear-gradient(120deg,rgba(23,180,248,var(--sharea)),rgba(124,92,246,var(--shareb)));border:2px solid rgba(124,92,246,.45)}
.st{display:flex;gap:30px;margin-bottom:38px;align-items:flex-start}
.n{flex:none;width:76px;height:76px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:700;color:#fff;background:linear-gradient(135deg,#17b4f8,#7c5cf6)}
.st h4{font-size:38px;font-weight:700;margin-bottom:6px;line-height:1.2}.st p{font-size:28px;line-height:1.45}
'''


def paras(lst):
    return "".join(f"<p>{md(x)}</p>" for x in (lst or []))


def slide_html(s, i):
    t = s["tipo"]
    if t == "portada":
        out = ""
        if s.get("tachado"):
            out += '<h1 style="font-size:118px">' + "<br>".join(f'<span class="strike">{md(x)}</span>' for x in s["tachado"]) + "</h1>"
        size = s.get("tamano", 118)
        out += f'<h1 style="font-size:{size}px;margin-top:{40 if s.get("tachado") else 0}px">{md(s["titulo"])}</h1>'
        if s.get("subtitulo"):
            out += f'<p style="margin-top:44px;font-size:40px">{md(s["subtitulo"])}</p>'
        out += f'<p style="margin-top:60px;font-size:44px;color:var(--ink);font-weight:700">{md(s.get("pie", ""))} <span style="color:var(--muted);font-weight:400">Desliza →</span></p>'
        return out
    head = (f'<div class="k">{md(s["etiqueta"])}</div>' if s.get("etiqueta") else "") + f'<h2>{md(s["titulo"])}</h2>'
    if t == "texto":
        out = head + paras(s.get("cuerpo"))
        if s.get("destacado"):
            out += f'<div class="rule"></div><p class="dest">{md(s["destacado"])}</p>'
        return out
    if t == "caso":
        c = s["caso"]
        return head + paras(s.get("cuerpo")) + (
            f'<div class="card"><p style="font-size:28px;color:var(--muted);margin-bottom:10px">{md(c["cliente"])}</p>'
            f'<p style="font-size:40px;color:var(--ink);font-weight:700;line-height:1.3">{md(c["resultado"])}</p></div>')
    if t == "comparativa":
        a, b, cm = s["izq"], s["der"], s.get("comun")
        out = head + (f'<div class="cols"><div class="col"><h3 style="color:var(--label)">{md(a["titulo"])}</h3><p>{md(a["texto"])}</p></div>'
                      f'<div class="col"><h3 style="color:var(--violet)">{md(b["titulo"])}</h3><p>{md(b["texto"])}</p></div></div>')
        if cm:
            out += (f'<div class="share"><p style="font-size:28px;color:var(--soft);margin-bottom:12px">{md(cm.get("intro", ""))}</p>'
                    f'<p style="font-size:36px;color:var(--ink);font-weight:700;line-height:1.4">{md(cm["texto"])}</p></div>')
        return out
    if t == "pasos":
        return head + "".join(
            f'<div class="st"><div class="n">{k}</div><div><h4>{md(p["titulo"])}</h4><p>{md(p["texto"])}</p></div></div>'
            for k, p in enumerate(s["pasos"], 1))
    if t == "cta":
        out = logo(f"cta{i}", "width:150px;height:150px;margin-bottom:56px") + f'<h1 style="font-size:96px">{md(s["titulo"])}</h1>'
        if s.get("texto"):
            out += f'<p style="font-size:42px;margin-top:24px;color:var(--ink)">{md(s["texto"])}</p>'
        if s.get("secundario"):
            out += f'<div class="rule"></div><p>{md(s["secundario"])}</p>'
        out += f'<p style="margin-top:28px;font-size:36px;font-weight:700"><span class="grad">{md(s.get("web", "corexia.es"))}</span></p>'
        return out
    raise ValueError(f"Tipo de slide desconocido: {t}")


def page(inner, n, total, ff, tema):
    corners = ('<div class="br tl"></div><div class="br tr"></div><div class="br bl"></div><div class="br brr"></div>'
               '<div class="sq" style="left:43px;top:43px;background:#17b4f8"></div><div class="sq" style="right:43px;top:43px;background:#7c5cf6"></div>'
               '<div class="sq" style="left:43px;bottom:43px;background:#7c5cf6"></div><div class="sq" style="right:43px;bottom:43px;background:#17b4f8"></div>')
    return (f'<html><head><meta charset="utf-8"><style>{ff}{tema}{CSS}</style></head><body><div class="bg"></div><div class="glow"></div><div class="glow2"></div>'
            f'{corners}<div class="c">{inner}</div><div class="foot"><div class="brand">{logo(n, "width:40px;height:40px")}corexia.es</div>'
            f'<div>{n} / {total}</div></div></body></html>')


async def render(spec, out, prefijo, variante=None):
    slides = spec["slides"] if isinstance(spec, dict) else spec
    variante = variante or (spec.get("variante") if isinstance(spec, dict) else None) or "noche"
    tema = tema_css(variante)
    print(f"Variante: {variante}", file=sys.stderr)
    out.mkdir(parents=True, exist_ok=True)
    ff = font_face()
    paths = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": 1080, "height": 1350})
        for i, s in enumerate(slides, 1):
            await pg.set_content(page(slide_html(s, i), i, len(slides), ff, tema))
            await pg.evaluate("document.fonts.ready")
            await pg.wait_for_timeout(150)
            over = await pg.evaluate("(()=>{const c=document.querySelector('.c');return c.scrollHeight>c.clientHeight+2})()")
            f = out / f"{prefijo}-{i}.png"
            await pg.screenshot(path=str(f))
            paths.append(f)
            if over:
                print(f"AVISO: el texto de la slide {i} desborda; acórtalo y vuelve a renderizar", file=sys.stderr)
        await b.close()
    try:
        from PIL import Image
        # PDF para LinkedIn (documento = carrusel deslizable)
        ims = [Image.open(f).convert("RGB") for f in paths]
        pdf = out / f"{prefijo}-linkedin.pdf"
        ims[0].save(pdf, save_all=True, append_images=ims[1:], resolution=150)
        print(pdf)
        W, H, cols = 360, 450, 4
        rows = (len(paths) + cols - 1) // cols
        sheet = Image.new("RGB", (W * cols, H * rows), "black")
        for k, f in enumerate(paths):
            sheet.paste(Image.open(f).resize((W, H)), ((k % cols) * W, (k // cols) * H))
        sheet.save(out / f"{prefijo}-preview.jpg", quality=85)
    except ImportError:
        print("AVISO: falta Pillow (pip install pillow); no se ha generado el PDF de LinkedIn ni la vista previa", file=sys.stderr)
    for f in paths:
        print(f)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("salida")
    ap.add_argument("--prefijo", default="corexia")
    ap.add_argument("--variante", choices=list(TEMAS), help="anula la clave \"variante\" del JSON")
    a = ap.parse_args()
    asyncio.run(render(json.loads(Path(a.spec).read_text(encoding="utf-8")), Path(a.salida), a.prefijo, a.variante))
