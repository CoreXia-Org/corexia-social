#!/usr/bin/env python3
"""Renderiza un carrusel de Corexia (1080x1350 PNG) a partir de un JSON de slides.

Uso: python render_slides.py spec.json carpeta_salida [--prefijo nombre]
Marcado en textos: [texto] = degradado de marca, **texto** = negrita blanca, \n = salto.
Tipos de slide: portada, texto, caso, comparativa, pasos, cta y visuales: dato, cita, antesdespues,
google, iconos, notificaciones (ver SKILL.md).
Opciones: portada con "cifra" gigante; cualquier slide con "fondo": "degradado" (slide de acento).
Pieza (clave "pieza"): carrusel (6-8 slides) o imagen (1 sola slide, sin numeración ni «Desliza»).
Variantes (clave "variante" del JSON o --variante): noche (fondo navy), dia (fondo claro) y boceto
(papel, tinta navy e ilustraciones vectoriales planas con rough.js; clave "dibujos" por slide).
"""
import argparse, asyncio, base64, html, json, re, sys
from pathlib import Path

try:
    from playwright.async_api import async_playwright
except ImportError:
    sys.exit("Falta playwright: pip install playwright && python -m playwright install chromium")

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "assets" / "fonts"
ROUGH = ROOT / "assets" / "vendor" / "rough.js"
DIBUJOS_JS = ROOT / "assets" / "dibujos.js"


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
    t = re.sub(r"==(.+?)==", r'<span class="sel">\1</span>', t)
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
              "col": "rgba(10,22,46,.75)", "colb": "rgba(120,150,220,.2)", "sharea": ".16", "shareb": ".2", "shadow": "none",
              "phone": "#1c2742"},
    "dia": {"bg": "#f3f6fc", "ink": "#0b1530", "text": "#44506b", "muted": "#6b7690", "soft": "#24304d", "dot": "#0b1530",
            "grid": "rgba(40,70,160,.06)", "glow1": "rgba(23,180,248,.16)", "glow2": "rgba(124,92,246,.13)",
            "label": "#0a86c4", "violet": "#6a46f0", "card": "#fff", "cardb": "rgba(23,140,248,.35)",
            "col": "#fff", "colb": "rgba(40,70,160,.14)", "sharea": ".1", "shareb": ".14",
            "shadow": "0 18px 40px rgba(20,40,100,.08)", "phone": "#0b1530"},
    "boceto": {"bg": "#f4f6fb", "ink": "#0b1530", "text": "#2b3550", "muted": "#6b7690", "soft": "#0b1530", "dot": "#0b1530",
               "grid": "transparent", "glow1": "transparent", "glow2": "transparent",
               "label": "#6a46f0", "violet": "#7c5cf6", "card": "transparent", "cardb": "#0b1530",
               "col": "transparent", "colb": "#0b1530", "sharea": "0", "shareb": "0", "shadow": "none", "phone": "#0b1530"},
}


def tema_css(nombre):
    if nombre not in TEMAS:
        sys.exit(f"Variante desconocida: {nombre}. Usa: {', '.join(TEMAS)}")
    return ":root{" + "".join(f"--{k}:{v};" for k, v in TEMAS[nombre].items()) + "}"


# Iconos de trazo (24x24) para el tipo "iconos".
ICONOS = {
    "reloj": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "euro": '<path d="M17 6.5A7 7 0 1 0 17 17.5"/><path d="M4 10h9M4 14h9"/>',
    "movil": '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
    "lupa": '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    "grafica": '<path d="M4 4v16h16"/><path d="m7 15 4-4 3 3 5-6"/>',
    "check": '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    "mensaje": '<path d="M4 5h16v11H9l-5 4z"/>',
    "ubicacion": '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    "estrella": '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 2.8 1.1-6.1-4.5-4.3 6.1-.8z"/>',
    "rayo": '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    "usuario": '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    "escudo": '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    "calendario": '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    "carrito": '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4h11L21 7H6"/>',
    "documento": '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>',
    "ajustes": '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
}
VISUALES = ("dato", "cita", "antesdespues", "google", "iconos", "notificaciones")


def icono(nombre, size):
    if nombre not in ICONOS:
        sys.exit(f"Icono desconocido: {nombre}. Usa: {', '.join(ICONOS)}")
    return (f'<svg viewBox="0 0 24 24" width="{size}" height="{size}" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round">{ICONOS[nombre]}</svg>')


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
.big{display:inline-block;font-weight:700;line-height:1;letter-spacing:-6px;margin-bottom:34px;padding-bottom:10px}
.src{font-size:26px;color:var(--muted)}
.qm{display:inline-block;font-family:Georgia,"DejaVu Serif",serif;font-size:300px;font-weight:700;line-height:1;height:150px;overflow:visible;margin-bottom:10px;padding-right:10px}
.quote{font-size:62px;line-height:1.2;margin-bottom:56px}
.who{display:flex;align-items:center;gap:24px}
.av{width:88px;height:88px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:700;color:#fff;background:linear-gradient(135deg,#17b4f8,#7c5cf6)}
.who .wn{font-size:32px;color:var(--ink);font-weight:700;line-height:1.3}.who .wr{font-size:26px;margin:0;color:var(--muted)}
.ba{border-radius:22px;padding:34px 40px;border:2px solid var(--colb);background:var(--col);box-shadow:var(--shadow)}
.ba-d{border:3px solid transparent;background:linear-gradient(var(--col),var(--col)) padding-box,linear-gradient(90deg,#17b4f8,#7c5cf6) border-box}
.bah{font-size:26px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-bottom:18px;color:var(--muted)}
.ba-d .bah{color:var(--label)}
.li{display:flex;gap:18px;font-size:31px;line-height:1.4}.li+.li{margin-top:12px}
.ba-a .li{color:var(--muted)}.ba-d .li{color:var(--ink);font-weight:500}
.mk{flex:none;width:40px;font-weight:700}.ba-a .mk{color:var(--muted)}
.arrow{text-align:center;font-size:54px;line-height:1;margin:16px 0;color:var(--label)}
.phone{width:600px;margin:0 auto;border-radius:56px;padding:18px;background:var(--phone);box-shadow:0 30px 70px rgba(5,10,30,.35)}
.scr{border-radius:40px;background:#fff;height:620px;overflow:hidden;padding:30px 26px;color:#202124}
.sbar{display:flex;align-items:center;gap:14px;border-radius:40px;padding:16px 24px;box-shadow:0 2px 8px rgba(32,33,36,.2);font-size:24px;color:#202124}
.tabs{display:flex;gap:28px;font-size:19px;color:#5f6368;margin:22px 8px 18px}.tabs .on{color:#1a73e8;border-bottom:3px solid #1a73e8;padding-bottom:6px}
.map{height:130px;border-radius:18px;background:#e8eef6;background-image:linear-gradient(#d6dfeb 2px,transparent 2px),linear-gradient(90deg,#d6dfeb 2px,transparent 2px);background-size:46px 46px;position:relative;margin-bottom:14px}
.pin{position:absolute;width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#9aa4b2}.pin.hl{background:#ea4335;width:30px;height:30px}
.res{border-radius:14px;padding:14px 18px;margin-bottom:10px}
.res.hl{background:linear-gradient(90deg,rgba(23,180,248,.12),rgba(124,92,246,.12));border:2px solid #17b4f8}
.rn{font-size:23px;color:#1a0dab;font-weight:500}.rd{font-size:18px;color:#5f6368;margin-top:4px}.rd .stars{color:#f4b400}
.sk{height:16px;border-radius:8px;background:#e3e6ea;margin:6px 0}
.igrid{display:grid;grid-template-columns:1fr 1fr;gap:26px}
.ic{border-radius:22px;padding:34px 32px;background:var(--col);border:2px solid var(--colb);box-shadow:var(--shadow)}
.ib{color:#fff;width:76px;height:76px;border-radius:20px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#17b4f8,#7c5cf6);margin-bottom:22px}
.ic h4{font-size:34px;font-weight:700;line-height:1.2;margin-bottom:8px}.ic p{font-size:26px;line-height:1.45}
.irow{display:flex;gap:30px;align-items:flex-start;margin-bottom:34px}.irow .ib{flex:none;margin:0}
.irow h4{font-size:38px;font-weight:700;line-height:1.2;margin-bottom:6px}.irow p{font-size:28px;line-height:1.45}
.foot .cta-img{color:var(--ink);font-weight:500}
.lock{width:560px;margin:0 auto;border-radius:56px;padding:18px;background:var(--phone);box-shadow:0 30px 70px rgba(5,10,30,.35)}
.lscr{border-radius:40px;height:640px;overflow:hidden;padding:34px 22px;background:linear-gradient(165deg,#13204a 0%,#3a2d80 55%,#1590d8 100%);color:#fff;text-align:center}
.clk{font-size:92px;font-weight:500;line-height:1;letter-spacing:-2px}
.dte{font-size:22px;color:rgba(255,255,255,.8);margin:8px 0 24px}
.ntf{display:flex;gap:16px;text-align:left;background:rgba(255,255,255,.92);color:#16181d;border-radius:24px;padding:14px 18px;margin-bottom:10px;box-shadow:0 6px 18px rgba(0,0,0,.18)}
.ntf .ni{color:#fff;flex:none;width:48px;height:48px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#17b4f8,#7c5cf6)}
.ntf .na{display:flex;justify-content:space-between;font-size:15px;color:#6b7280;text-transform:uppercase;letter-spacing:1px}
.ntf .nt{font-size:21px;font-weight:700;line-height:1.25;margin-top:2px}.ntf .nx{font-size:18px;color:#3f4550;line-height:1.3}
.sel{display:inline-block;position:relative;padding:.06em .3em;margin:.12em 0;background:rgba(23,180,248,.22);border-left:4px solid var(--label);border-right:4px solid var(--label);font-weight:400;text-transform:uppercase;font-size:.52em;letter-spacing:-.02em;line-height:1.15;vertical-align:middle}
.sel:before,.sel:after{content:"";position:absolute;width:18px;height:18px;border-radius:50%;background:var(--label)}
.sel:before{left:-11px;top:-9px}.sel:after{right:-11px;bottom:-9px}
body.boceto .bg{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .09 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
body.boceto h1{letter-spacing:-4px;line-height:1}body.boceto h2{letter-spacing:-2px}
body.boceto .grad{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:var(--ink)}
body.boceto .cta-img .grad,body.boceto p .grad{color:var(--label)}
body.boceto .sel{background:linear-gradient(90deg,rgba(23,180,248,.22),rgba(124,92,246,.22));border-left-color:#17b4f8;border-right-color:#7c5cf6}
body.boceto .sel:before{background:#17b4f8}body.boceto .sel:after{background:#7c5cf6}
body.boceto .card,body.boceto .col,body.boceto .ic,body.boceto .ba,body.boceto .share{background:transparent;border:3px solid var(--ink);border-radius:255px 18px 225px 18px/18px 225px 18px 255px;box-shadow:none}
body.boceto .ba-d{border-color:var(--label)}
body.boceto .n,body.boceto .ib,body.boceto .av{background:transparent;border:3px solid var(--ink);color:var(--ink);border-radius:50% 45% 52% 48%/48% 52% 46% 54%}
body.boceto .ib{border-radius:18px 22px 16px 24px}
body.boceto .rule{background:linear-gradient(90deg,#17b4f8,#7c5cf6);height:4px}
body.boceto .strike:after{background:var(--label)}
.hdr{position:absolute;left:104px;top:70px;display:flex;align-items:center;gap:18px;font-size:50px;font-weight:700;letter-spacing:-1.5px;color:var(--ink)}
.hdr .dom{color:var(--muted);font-weight:500}
.hdr:after{content:"";width:260px;height:4px;margin-left:22px;border-radius:2px;background:linear-gradient(90deg,#17b4f8,#7c5cf6)}
body.boceto .foot .brand{visibility:hidden}
.dib{position:absolute;overflow:visible;pointer-events:none}
.ilus{mix-blend-mode:multiply;height:auto}
#ov{position:absolute;left:0;top:0;width:1080px;height:1350px;overflow:visible;pointer-events:none}
body.acento{background:linear-gradient(140deg,#17b4f8 0%,#4f7ff7 45%,#7c5cf6 100%);--ink:#fff;--text:rgba(255,255,255,.9);--muted:rgba(255,255,255,.78);--soft:#fff;--label:#fff;--grid:rgba(255,255,255,.08);--dot:#fff}
body.acento .glow,body.acento .glow2{display:none}
body.acento .sq{background:#fff!important}
body.acento .grad{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:#071234}
body.acento .rule{background:#fff}
body.acento svg [stroke^="url"]{stroke:#fff}
body.acento .av{background:#fff;color:#4f7ff7}
'''


def paras(lst):
    return "".join(f"<p>{md(x)}</p>" for x in (lst or []))


def slide_html(s, i):
    t = s["tipo"]
    if t == "portada":
        out = ""
        if s.get("tachado"):
            out += '<h1 style="font-size:118px">' + "<br>".join(f'<span class="strike">{md(x)}</span>' for x in s["tachado"]) + "</h1>"
        if s.get("cifra"):
            out += f'<div><span class="big grad" style="font-size:{s.get("tamano_cifra", 400)}px;letter-spacing:-12px;margin-bottom:10px">{md(s["cifra"])}</span></div>'
        size = s.get("tamano", 84 if s.get("cifra") else 118)
        out += f'<h1 style="font-size:{size}px;margin-top:{40 if s.get("tachado") else 0}px">{md(s["titulo"])}</h1>'
        if s.get("subtitulo"):
            out += f'<p style="margin-top:44px;font-size:40px">{md(s["subtitulo"])}</p>'
        desliza = "" if s.get("_unica") else ' <span style="color:var(--muted);font-weight:400">Desliza →</span>'
        if s.get("pie") or desliza:
            out += f'<p style="margin-top:60px;font-size:44px;color:var(--ink);font-weight:700">{md(s.get("pie", ""))}{desliza}</p>'
        return out
    head = (f'<div class="k">{md(s["etiqueta"])}</div>' if s.get("etiqueta") else "") + (f'<h2>{md(s["titulo"])}</h2>' if s.get("titulo") else "")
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
    if t == "dato":
        out = (f'<div class="k">{md(s["etiqueta"])}</div>' if s.get("etiqueta") else "")
        out += f'<div><span class="big grad" style="font-size:{s.get("tamano", 230)}px">{md(s["cifra"])}</span></div>'
        out += f'<h2 style="margin-bottom:28px">{md(s["titulo"])}</h2>'
        if s.get("texto"):
            out += f'<p>{md(s["texto"])}</p>'
        if s.get("fuente"):
            out += f'<div class="rule"></div><p class="src">{md(s["fuente"])}</p>'
        return out
    if t == "cita":
        out = (f'<div class="k">{md(s["etiqueta"])}</div>' if s.get("etiqueta") else "")
        out += f'<div><span class="qm grad">“</span></div><h2 class="quote">{md(s["texto"])}</h2>'
        if s.get("autor"):
            ini = "".join(w[0] for w in s["autor"].split() if w.lower() not in ("y", "e", "de", "del", "la"))[:2].upper()
            out += (f'<div class="who"><div class="av">{html.escape(ini)}</div><div><p class="wn">{md(s["autor"])}</p>'
                    f'<p class="wr">{md(s.get("rol", ""))}</p></div></div>')
        return out
    if t == "antesdespues":
        def bloque(d, cls, marca, defecto):
            items = "".join(f'<p class="li"><span class="mk">{marca}</span><span>{md(x)}</span></p>' for x in d.get("items", []))
            return f'<div class="ba {cls}"><div class="bah">{md(d.get("titulo", defecto))}</div>{items}</div>'
        return head + bloque(s["antes"], "ba-a", "✕", "Antes") + '<div class="arrow">↓</div>' + bloque(s["despues"], "ba-d", "✓", "Después")
    if t == "google":
        pins = ('<div class="pin" style="left:18%;top:40%"></div><div class="pin" style="left:62%;top:25%"></div>'
                '<div class="pin" style="left:78%;top:58%"></div><div class="pin hl" style="left:40%;top:30%"></div>')
        res = ""
        for r in s.get("resultados", []):
            if r.get("nombre"):
                det = md(r.get("detalle", ""))
                if r.get("estrellas"):
                    det = f'{html.escape(str(r["estrellas"]))} <span class="stars">★★★★★</span> · ' + det
                res += f'<div class="res{" hl" if r.get("destacado") else ""}"><div class="rn">{md(r["nombre"])}</div><div class="rd">{det}</div></div>'
            else:
                res += '<div class="res"><div class="sk" style="width:55%;height:20px"></div><div class="sk" style="width:80%"></div></div>'
        out = head.replace('<h2>', '<h2 style="margin-bottom:28px">', 1)
        if s.get("texto"):
            out += f'<p style="margin:-6px 0 34px">{md(s["texto"])}</p>'
        return out + (f'<div class="phone"><div class="scr"><div class="sbar">{icono("lupa", 26).replace("currentColor", "#5f6368")}'
                      f'{html.escape(s["busqueda"])}</div><div class="tabs"><span class="on">Todo</span><span>Maps</span>'
                      f'<span>Imágenes</span><span>Noticias</span></div><div class="map">{pins}</div>{res}</div></div>')
    if t == "iconos":
        items = s["items"]
        if len(items) == 4:
            cuerpo = '<div class="igrid">' + "".join(
                f'<div class="ic"><div class="ib">{icono(x["icono"], 40)}</div><h4>{md(x["titulo"])}</h4><p>{md(x.get("texto", ""))}</p></div>'
                for x in items) + "</div>"
        else:
            cuerpo = "".join(
                f'<div class="irow"><div class="ib">{icono(x["icono"], 40)}</div><div><h4>{md(x["titulo"])}</h4><p>{md(x.get("texto", ""))}</p></div></div>'
                for x in items)
        return head + cuerpo
    if t == "notificaciones":
        avisos = "".join(
            f'<div class="ntf"><div class="ni">{icono(a.get("icono", "mensaje"), 26)}</div><div style="flex:1">'
            f'<div class="na"><span>{html.escape(a.get("app", "Tu web"))}</span><span>{html.escape(a.get("cuando", "ahora"))}</span></div>'
            f'<div class="nt">{md(a["titulo"])}</div><div class="nx">{md(a.get("texto", ""))}</div></div></div>'
            for a in s["avisos"])
        out = head.replace('<h2>', '<h2 style="margin-bottom:28px">', 1)
        if s.get("texto"):
            out += f'<p style="margin:-6px 0 34px">{md(s["texto"])}</p>'
        return out + (f'<div class="lock"><div class="lscr"><div class="clk">{html.escape(s.get("hora", "9:41"))}</div>'
                      f'<div class="dte">{html.escape(s.get("fecha", ""))}</div>{avisos}</div></div>')
    raise ValueError(f"Tipo de slide desconocido: {t}")


POSICIONES = {"arriba-izq": (60, 150), "arriba-der": (None, 30), "abajo-izq": (50, None), "abajo-der": (None, None),
              "centro-izq": (50, "c"), "centro-der": (None, "c")}


BASE = Path(".")  # carpeta del JSON: las rutas de "imagen" son relativas a ella
ILUSTRACIONES = Path(__file__).resolve().parent.parent / "assets" / "ilustraciones"  # <nombre>.png por dibujo


def imagen_html(d):
    """Ilustración en PNG/JPG (p. ej. generada con IA en el estilo de references/ilustracion.md).
    {"imagen": ruta, "x", "y", "tam": ancho px}. Se funde con el papel con multiply: el fondo de la imagen debe ser blanco."""
    ruta = Path(d["imagen"])
    ruta = ruta if ruta.is_absolute() else BASE / ruta
    if not ruta.exists():
        ruta = Path(__file__).resolve().parent.parent / d["imagen"]
    mime = "image/png" if ruta.suffix.lower() == ".png" else "image/jpeg"
    b64 = base64.b64encode(ruta.read_bytes()).decode()
    return (f'<img class="dib ilus" src="data:{mime};base64,{b64}" '
            f'style="left:{d.get("x", 60)}px;top:{d.get("y", 170)}px;width:{d.get("tam", 960)}px">')


def dibujos_html(lista):
    out = ""
    for k, d in enumerate(lista or []):
        if d.get("imagen"):
            out += imagen_html(d)
            continue
        tam = d.get("tam", 420)
        x, y = d.get("x"), d.get("y")
        px, py = POSICIONES.get(d.get("pos", "abajo-izq"), (50, None))
        if x is None:
            x = px if px is not None else 1080 - 50 - tam
        if y is None:
            y = (1350 - tam) // 2 if py == "c" else (py if py is not None else 1350 - 170 - tam)
        png = ILUSTRACIONES / f"{d['nombre']}.png"
        if png.exists() and not d.get("vector"):  # ilustración de la librería en imagen (mejor acabado)
            rot = f"transform:rotate({d['rot']}deg);" if d.get("rot") else ""
            b64 = base64.b64encode(png.read_bytes()).decode()
            out += (f'<img class="dib ilus" alt="" src="data:image/png;base64,{b64}" '
                    f'style="left:{x}px;top:{y}px;width:{tam}px;height:{tam}px;object-fit:contain;{rot}">')
            continue
        sw = round(5.2 * 200 / tam, 2)  # grosor visual constante (~5 px)
        op = html.escape(json.dumps({"seed": d.get("seed", 11 + k * 7), "sw": d.get("trazo", sw), "acento": d.get("acento", True)}))
        rot = f"transform:rotate({d['rot']}deg);" if d.get("rot") else ""
        out += (f'<svg class="dib" data-dibujo="{html.escape(d["nombre"])}" data-op="{op}" viewBox="0 0 200 200" '
                f'style="left:{x}px;top:{y}px;width:{tam}px;height:{tam}px;{rot}"></svg>')
    return out


SCRIPT_BOCETO = """<script>{rough}</script><script>{dib}</script><script>
document.fonts.ready.then(() => {{
  try {{
    document.querySelectorAll('svg[data-dibujo]').forEach(el => dibujar(el, el.dataset.dibujo, JSON.parse(el.dataset.op)));
    const ov = document.getElementById('ov'), rc = rough.svg(ov);
    let defs = '';
    document.querySelectorAll('h1 .grad, h2 .grad').forEach((e, i) => {{
      const r = e.getBoundingClientRect();
      defs += `<linearGradient id="cxg${{i}}" gradientUnits="userSpaceOnUse" x1="${{r.left - 40}}" y1="0" x2="${{r.right + 40}}" y2="0"><stop offset="0" stop-color="#17b4f8"/><stop offset="1" stop-color="#7c5cf6"/></linearGradient>`;
      const o = {{stroke: `url(#cxg${{i}})`, strokeWidth: 5, roughness: 1.3, bowing: 2, seed: 9 + i, disableMultiStroke: true}};
      if (r.width / r.height > 3.6) {{  // palabra muy ancha: subrayado a mano en vez de círculo
        const y = r.bottom - r.height * 0.08;
        ov.appendChild(rc.curve([[r.left - 6, y], [r.left + r.width * .5, y + 10], [r.right + 8, y - 2]], o));
        ov.appendChild(rc.curve([[r.left + 14, y + 14], [r.left + r.width * .55, y + 20], [r.right - 10, y + 10]], o));
      }} else {{
        ov.appendChild(rc.ellipse(r.left + r.width / 2, r.top + r.height / 2 + 4, r.width + 56, r.height + 6, o));
      }}
    }});
    ov.insertAdjacentHTML('afterbegin', '<defs>' + defs + '</defs>');
  }} catch (err) {{ window.__error = String(err); }}
  Promise.all([...document.images].map(i => i.decode().catch(() => {{}}))).then(() => {{ window.__listo = true; }});
}});
</script>"""


def page(inner, n, total, ff, tema, derecha=None, acento=False, boceto=False, s=None):
    s = s or {}
    if boceto:
        caja = s.get("caja")
        estilo_c = f' style="left:{caja[0]}px;top:{caja[1]}px;right:{caja[2]}px;bottom:{caja[3]}px;justify-content:flex-start"' if caja else ""
        script = SCRIPT_BOCETO.format(rough=ROUGH.read_text(encoding="utf-8"), dib=DIBUJOS_JS.read_text(encoding="utf-8"))
        return (f'<html><head><meta charset="utf-8"><style>{ff}{tema}{CSS}</style></head><body class="boceto{" acento" if acento else ""}">'
                f'<div class="bg"></div><div class="hdr">{logo("h" + str(n), "width:86px;height:86px")}<span>corexia<span class="dom">.es</span></span></div>{dibujos_html(s.get("dibujos"))}<div class="c"{estilo_c}>{inner}</div>'
                f'<svg id="ov"></svg><div class="foot"><div class="brand">{logo(n, "width:40px;height:40px")}corexia.es</div>'
                f'<div>{derecha or f"{n} / {total}"}</div></div>{script}</body></html>')
    corners = ('<div class="br tl"></div><div class="br tr"></div><div class="br bl"></div><div class="br brr"></div>'
               '<div class="sq" style="left:43px;top:43px;background:#17b4f8"></div><div class="sq" style="right:43px;top:43px;background:#7c5cf6"></div>'
               '<div class="sq" style="left:43px;bottom:43px;background:#7c5cf6"></div><div class="sq" style="right:43px;bottom:43px;background:#17b4f8"></div>')
    return (f'<html><head><meta charset="utf-8"><style>{ff}{tema}{CSS}</style></head><body{' class="acento"' if acento else ''}><div class="bg"></div><div class="glow"></div><div class="glow2"></div>'
            f'{corners}<div class="c">{inner}</div><div class="foot"><div class="brand">{logo(n, "width:40px;height:40px")}corexia.es</div>'
            f'<div>{derecha or f"{n} / {total}"}</div></div></body></html>')


async def render(spec, out, prefijo, variante=None):
    slides = spec["slides"] if isinstance(spec, dict) else spec
    variante = variante or (spec.get("variante") if isinstance(spec, dict) else None) or "noche"
    tema = tema_css(variante)
    unica = isinstance(spec, dict) and spec.get("pieza") == "imagen"
    derecha = None
    if unica:
        if len(slides) != 1:
            sys.exit(f"Una pieza 'imagen' lleva exactamente 1 slide (hay {len(slides)}).")
        slides = [dict(slides[0], _unica=True)]
        palabra = spec.get("palabra_cta")
        derecha = f'<span class="cta-img">Comenta <span class="grad">{html.escape(palabra)}</span></span>' if palabra else "corexia.es"
    print(f"Variante: {variante}", file=sys.stderr)
    out.mkdir(parents=True, exist_ok=True)
    ff = font_face()
    paths = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": 1080, "height": 1350})
        for i, s in enumerate(slides, 1):
            await pg.set_content(page(slide_html(s, i), i, len(slides), ff, tema, derecha, s.get("fondo") == "degradado", variante == "boceto", s))
            await pg.evaluate("document.fonts.ready")
            if variante == "boceto":
                await pg.wait_for_function("window.__listo === true", timeout=10000)
                err = await pg.evaluate("window.__error || ''")
                if err:
                    sys.exit(f"Error al dibujar la slide {i}: {err}")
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
        if unica:
            # Imagen única: LinkedIn la recibe como imagen (sin PDF); la vista previa es la propia pieza.
            Image.open(paths[0]).convert("RGB").save(out / f"{prefijo}-preview.jpg", quality=85)
            for f in paths:
                print(f)
            return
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
    BASE = Path(a.spec).resolve().parent
    asyncio.run(render(json.loads(Path(a.spec).read_text(encoding="utf-8")), Path(a.salida), a.prefijo, a.variante))
