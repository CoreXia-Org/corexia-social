// Ilustraciones vectoriales planas para la variante «boceto» (rough.js con roughness 0, MIT, en assets/vendor),
// con la paleta de Corexia: contorno navy uniforme, rellenos lisos en azul, violeta y cian, piel y papel en blanco.
// Cada dibujo se traza en un lienzo de 200x200.
// Uso: dibujar(svg, "nombre", {seed, sw, acento}) — sw = grosor del trazo en unidades del lienzo.
(function () {
  const INK = "#0b1530", C1 = "#17b4f8", C2 = "#7c5cf6", AZ = "#4f6ef7", PAPEL = "#f1f2fc";
  const T1 = "#d3effd", T2 = "#9d8afa", SOMBRA = "#e1e6f3", PELO2 = "#34467e";
  window.CX_ACC = C2;

  function aleatorio(seed) {
    let s = (seed || 1) % 2147483647;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function texto(svg, x, y, str, size, rot, color) {
    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("x", x); t.setAttribute("y", y);
    t.setAttribute("font-family", "CxPoppins, Poppins, sans-serif"); t.setAttribute("font-weight", "700");
    t.setAttribute("font-size", size); t.setAttribute("fill", color || INK);
    t.setAttribute("text-anchor", "middle"); t.setAttribute("dominant-baseline", "central");
    if (rot) t.setAttribute("transform", `rotate(${rot} ${x} ${y})`);
    t.textContent = str;
    svg.appendChild(t);
  }

  // Rellenos lisos (estilo vectorial plano) + contorno en tinta
  let SVG = null; // lienzo en curso (para los degradados de rel)
  const DEG = { [C2]: [C2, AZ], [AZ]: [AZ, C2], [C1]: [C1, AZ] };
  const rel = (s, color) => ({ ...s, fill: DEG[color] && SVG ? grad(SVG, DEG[color][0], DEG[color][1], 1, 0.4) : color, fillStyle: "solid" });
  const liso = rel;
  const fino = (s, k) => ({ ...s, strokeWidth: s.strokeWidth * (k || 0.6) });
  const plano = (s, color) => ({ ...s, stroke: "none", fill: color, fillStyle: "solid" }); // brillo o sombra sin contorno
  let nGrad = 0;
  function grad(svg, a, b, x2, y2) { // degradado lineal dentro del dibujo; devuelve url(#id)
    let defs = svg.querySelector("defs");
    if (!defs) { defs = document.createElementNS("http://www.w3.org/2000/svg", "defs"); svg.prepend(defs); }
    const id = "cxd" + (++nGrad);
    defs.insertAdjacentHTML("beforeend", `<linearGradient id="${id}" x1="0" y1="0" x2="${x2 ?? 1}" y2="${y2 ?? 1}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`);
    return `url(#${id})`;
  }
  const espejo = (pts) => pts.map(([x, y]) => [200 - x, y]);
  const mover = (pts, dy) => pts.map(([x, y]) => [x, y + dy]);

  // ---------- personajes en SVG directo (más control que rough.js: curvas suaves, degradados, brillos) ----------
  const PIEL = "#f1f2fc", PIEL_SOMBRA = "#d9dcf5";
  function svgRaw(svg, markup) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "g");
    el.innerHTML = markup;
    svg.appendChild(el);
    return el;
  }
  function gradId(svg, stops, x2, y2) { return grad(svg, stops[0], stops[1], x2, y2).slice(5, -1); }

  // Busto de traje. o = {pelo: "corto"|"melena", corbata, traje: [a, b], cara: {...}, tx, ty, brazos: "pensar"|"arriba"|null}
  function persona(svg, w, o) {
    const [ta, tb] = o.traje || [AZ, C2];
    const gT = gradId(svg, [ta, tb], 1, 0.3), gM = gradId(svg, [ta, tb], 0, 1);
    const L = `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const Lf = `stroke="${INK}" stroke-width="${w * 0.8}" stroke-linejoin="round" stroke-linecap="round" fill="none"`;
    const c = o.cara || {};
    let m = "";
    // pelo de detrás (melena)
    if (o.pelo === "melena") m += `<path d="M58 140 C 46 118 44 80 56 60 C 66 44 92 38 106 46 C 124 56 128 96 120 140 Z" fill="${INK}" ${L}/>`;
    // cuello y sombra bajo la barbilla
    m += `<path d="M72 112 L72 146 L92 146 L92 112 Z" fill="${PIEL}" ${L}/>`;
    m += `<path d="M72.8 122 Q 82 133 91.2 120 L 91.2 133 Q 82 141 72.8 134 Z" fill="${PIEL_SOMBRA}"/>`;
    // torso: hombros de americana
    m += `<path d="M12 200 L 14 178 C 16 162 26 154 42 150 L 66 142 L 98 142 L 122 150 C 138 154 148 162 150 178 L 152 200 Z" fill="url(#${gT})" ${L}/>`;
    m += `<path d="M66 142 L 82 182 L 98 142 Z" fill="#ffffff" ${L}/>`;
    if (o.corbata) {
      m += `<path d="M78 148 L 86 148 L 85 156 L 79 156 Z" fill="${C1}" ${L}/>`;
      m += `<path d="M79 156 L 85 156 L 88 200 L 76 200 Z" fill="${C1}" ${L}/>`;
    } else m += `<path d="M76 160 Q 82 168 88 160" ${Lf}/>`;
    // cuello de la camisa
    m += `<path d="M66 142 L 72 136 L 80 154 Z" fill="#ffffff" ${L}/><path d="M98 142 L 92 136 L 84 154 Z" fill="#ffffff" ${L}/>`;
    // solapas con muesca y brillo suave
    m += `<path d="M66 143 L 57 152 L 63 158 L 58 163 L 79 200" fill="rgba(255,255,255,.16)" ${L}/>`;
    m += `<path d="M98 143 L 107 152 L 101 158 L 106 163 L 85 200" fill="rgba(255,255,255,.16)" ${L}/>`;
    m += `<path d="M132 178 L 132 200" ${Lf}/>`;
    // orejas
    if (o.pelo !== "melena") {
      m += `<path d="M53 92 C 44 88 42 104 52 110" fill="${PIEL}" ${L}/><path d="M50 96 Q 47 101 51 105" ${Lf}/>`;
      m += `<path d="M111 92 C 120 88 122 104 112 110" fill="${PIEL}" ${L}/><path d="M114 96 Q 117 101 113 105" ${Lf}/>`;
    }
    // cara: óvalo con mandíbula
    m += `<path d="M53 84 C 53 64 64 54 82 54 C 100 54 111 64 111 84 C 111 104 101 124 82 125 C 64 124 53 104 53 84 Z" fill="${PIEL}" ${L}/>`;
    // pelo de delante con brillo en el borde
    if (o.pelo === "melena") {
      m += `<path d="M52 96 C 48 70 60 50 82 50 C 102 50 114 64 112 92 C 106 80 98 72 88 66 C 78 76 66 84 52 96 Z" fill="${INK}" ${L}/>`;
      m += `<path d="M57 82 C 59 66 68 57 80 55" stroke="#ffffff" stroke-width="${w * 0.7}" fill="none" stroke-linecap="round" opacity=".85"/>`;
    } else {
      m += `<path d="M52 96 C 46 74 52 50 72 43 C 84 39 96 40 104 44 L 112 36 L 110 47 C 117 55 118 72 112 92 C 110 80 106 72 100 67 C 92 71 76 71 66 66 C 60 74 55 83 52 96 Z" fill="${INK}" ${L}/>`;
      m += `<path d="M56 83 C 55 66 63 52 77 47" stroke="#ffffff" stroke-width="${w * 0.7}" fill="none" stroke-linecap="round" opacity=".85"/>`;
    }
    // rasgos
    const ci = c.cejaI || 0, cd = c.cejaD || 0, mx = c.mirada || 0, my = c.miradaY || 0;
    m += `<path d="M62 ${83 + ci} L 73 ${80 + ci}" stroke="${INK}" stroke-width="${w * 1.15}" stroke-linecap="round"/>`;
    m += `<path d="M89 ${79 + cd} L 100 ${81 + cd}" stroke="${INK}" stroke-width="${w * 1.15}" stroke-linecap="round"/>`;
    if (c.ojos === "cerrados") m += `<path d="M63 92 Q 68 87 73 92" ${Lf}/><path d="M90 92 Q 95 87 100 92" ${Lf}/>`;
    else m += `<ellipse cx="${68 + mx}" cy="${91 + my}" rx="2.6" ry="3.2" fill="${INK}"/><ellipse cx="${95 + mx}" cy="${90 + my}" rx="2.6" ry="3.2" fill="${INK}"/>`;
    m += `<path d="M83 90 L 79 103 L 84 103" ${Lf}/>`;
    if (c.boca === "sonrisa") m += `<path d="M72 111 Q 82 121 92 111 Z" fill="#ffffff" ${L}/>`;
    else if (c.boca === "suave") m += `<path d="M75 112 Q 82 117 89 112" ${Lf}/>`;
    else m += `<path d="M75 114 Q 81 111 88 113" ${Lf}/>`;

    // brazos
    if (o.brazos === "pensar") {
      m += `<path d="M14 200 C 24 180 44 160 58 146 L 75 155 C 62 170 46 186 42 200 Z" fill="url(#${gM})" ${L}/>`;
      m += `<path d="M21 190 C 31 175 43 162 55 151" stroke="#ffffff" stroke-width="${w * 0.7}" fill="none" stroke-linecap="round" opacity=".7"/>`;
      m += `<path d="M56 145 L 75 155 L 79 148 L 60 138 Z" fill="#ffffff" ${L}/>`;
      // mano: pulgar por la mandíbula y el índice doblado bajo la barbilla
      m += `<path d="M61 139 C 59 132 61 126 66 122 L 68 120 C 64 116 59 111 58 106 C 57 102 61 100 64 103 L 77 117 C 81 117 86 116 90 114 C 94 113 96 118 92 120 L 86 123 C 91 124 92 128 88 130 L 84 131 C 87 133 86 137 82 138 L 74 143 C 69 146 62 145 61 139 Z" fill="${PIEL}" ${L}/>`;
      m += `<path d="M76 125 L 85 123.5" ${Lf}/><path d="M76 131 L 84 131" ${Lf}/>`;
    } else if (o.brazos === "arriba") {
      m += `<path d="M28 156 L 44 150 L 28 96 L 12 102 Z" fill="url(#${gM})" ${L}/><path d="M136 156 L 120 150 L 136 96 L 152 102 Z" fill="url(#${gM})" ${L}/>`;
      m += `<path d="M12 102 L 28 96 L 26 90 L 10 96 Z" fill="#ffffff" ${L}/><path d="M152 102 L 136 96 L 138 90 L 154 96 Z" fill="#ffffff" ${L}/>`;
      m += `<rect x="9" y="72" width="18" height="20" rx="8" fill="${PIEL}" ${L}/><rect x="137" y="72" width="18" height="20" rx="8" fill="${PIEL}" ${L}/>`;
      m += `<path d="M13 80 Q 18 77 23 80" ${Lf}/><path d="M141 80 Q 146 77 151 80" ${Lf}/>`;
    }
    const gr = svgRaw(svg, m);
    gr.setAttribute("transform", `translate(${o.tx || 0} ${o.ty || 0})`);
    return gr;
  }

  function moneda(rc, g, svg, cx, cy, r, s, color) {
    g(rc.ellipse(cx + 4, cy + 5, r * 2, r * 2, liso(s, color)));
    g(rc.ellipse(cx, cy, r * 2, r * 2, liso(s, PAPEL)));
    g(rc.ellipse(cx, cy, r * 1.6, r * 1.6, fino(s)));
    texto(svg, cx, cy + 2, "€", r * 1.05, 0, INK);
  }

  const D = {
    // ---------- personas ----------
    // Reglas (references/ilustracion.md): busto vectorial plano, contorno navy uniforme, traje en degradado
    // violeta→azul, camisa y piel en blanco, pelo navy con un brillo, cara sobria (ojos pequeños, cejas, nariz y boca cortas).
    pensativo(rc, g, svg, s) { // profesional pensando: mano en la barbilla, mirada arriba, burbuja con «?»
      persona(svg, s.strokeWidth, { pelo: "corto", corbata: true, brazos: "pensar", tx: 18, cara: { mirada: 1.5, miradaY: -1, cejaD: -3 } });
      const L = `stroke="${INK}" stroke-width="${s.strokeWidth}" fill="${PIEL}"`;
      svgRaw(svg, `<circle cx="137" cy="62" r="3.6" ${L}/><circle cx="148" cy="50" r="6" ${L}/><ellipse cx="168" cy="27" rx="25" ry="20" ${L}/>`);
      texto(svg, 168, 28, "?", 26, 0, AZ);
    },
    contento(rc, g, svg, s) { // persona celebrando con los brazos arriba
      persona(svg, s.strokeWidth, { pelo: "corto", traje: [C1, AZ], brazos: "arriba", tx: 18, cara: { ojos: "cerrados", boca: "sonrisa", cejaI: -2, cejaD: -2 } });
      const a = `stroke-width="${s.strokeWidth}" stroke-linecap="round"`;
      svgRaw(svg, `<path d="M20 58 L 14 46 M182 58 L 188 46" stroke="${C2}" ${a}/><path d="M100 34 L 100 22" stroke="${C1}" ${a}/>`);
    },
    abogada(rc, g, svg, s) { // abogada con un documento en la mano
      persona(svg, s.strokeWidth, { pelo: "melena", tx: 12, cara: { boca: "suave" } });
      const L = `stroke="${INK}" stroke-width="${s.strokeWidth}" stroke-linejoin="round" stroke-linecap="round"`;
      svgRaw(svg, `<path d="M118 146 L 168 138 L 176 192 L 126 200 Z" fill="#ffffff" ${L}/>`
        + `<path d="M130 156 L 160 151" stroke="${C2}" stroke-width="${s.strokeWidth}" stroke-linecap="round"/>`
        + `<path d="M131 166 L 162 161 M132 176 L 156 172" fill="none" ${L} stroke-width="${s.strokeWidth * 0.7}"/>`
        + `<path d="M112 178 C 110 170 116 165 123 166 L 133 168 C 137 169 137 175 133 176 C 137 178 136 184 131 185 L 118 186 C 114 186 112 183 112 178 Z" fill="${PIEL}" ${L}/>`);
    },
    // ---------- objetos de oficina y negocio ----------
    lio(rc, g, svg, s, o) { // nube de dudas: papeles sueltos girando con interrogaciones
      const r = aleatorio(o.seed || 3);
      g(rc.path("M40 120 C 20 120 16 90 40 86 C 36 60 70 50 84 66 C 94 40 136 42 140 70 C 166 64 184 92 164 110 C 176 132 146 146 130 132 C 118 150 82 150 72 134 C 60 146 34 140 40 120 Z", rel(s, T1)));
      [[70, 92, C2], [104, 84, INK], [136, 96, C2], [96, 116, INK]].forEach(([x, y, c]) => texto(svg, x, y, "?", 28 + r() * 8, (r() - 0.5) * 40, c));
      if (o.cola !== false) { g(rc.circle(60, 160, 14, s)); g(rc.circle(44, 184, 8, s)); }
    },
    monedas(rc, g, svg, s) {
      moneda(rc, g, svg, 150, 44, 28, s, C1);
      moneda(rc, g, svg, 64, 70, 24, s, C2);
      moneda(rc, g, svg, 118, 138, 40, s, C1);
    },
    grafica(rc, g, svg, s) {
      g(rc.rectangle(36, 128, 30, 52, rel(s, C1)));
      g(rc.rectangle(78, 100, 30, 80, rel(s, C2)));
      g(rc.rectangle(120, 66, 30, 114, rel(s, C1)));
      const a = { ...s, stroke: C2, strokeWidth: s.strokeWidth * 1.1 };
      g(rc.curve([[26, 116], [68, 94], [102, 76], [150, 28]], a));
      g(rc.line(150, 28, 128, 32, a)); g(rc.line(150, 28, 146, 50, a));
      g(rc.line(22, 182, 178, 182, s));
    },
    bombilla(rc, g, svg, s) {
      g(rc.path("M100 30 C 62 30 50 66 64 90 C 74 106 80 112 80 128 L 120 128 C 120 112 126 106 136 90 C 150 66 138 30 100 30 Z", rel(s, C1, 8)));
      g(rc.rectangle(82, 132, 36, 12, liso(s, PAPEL))); g(rc.rectangle(86, 148, 28, 10, rel(s, C2, 4)));
      const a = { ...s, stroke: C2 };
      g(rc.line(100, 4, 100, 20, a)); g(rc.line(40, 28, 52, 40, a)); g(rc.line(160, 28, 148, 40, a));
      g(rc.line(22, 80, 40, 80, a)); g(rc.line(178, 80, 160, 80, a));
    },
    reloj(rc, g, svg, s) { // reloj de pared con aro en degradado y marcas horarias
      const w = s.strokeWidth, id = gradId(svg, [C1, AZ], 1, 1), L = `stroke="${INK}" stroke-width="${w}"`;
      let m = `<circle cx="100" cy="100" r="72" fill="url(#${id})" ${L}/><circle cx="100" cy="100" r="58" fill="#f1f2fc" ${L}/>`;
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6, r1 = k % 3 ? 50 : 46;
        m += `<path d="M${100 + Math.sin(a) * r1} ${100 - Math.cos(a) * r1} L ${100 + Math.sin(a) * 54} ${100 - Math.cos(a) * 54}" stroke="${INK}" stroke-width="${w * (k % 3 ? 0.6 : 1)}" stroke-linecap="round"/>`;
      }
      m += `<path d="M100 100 L 100 62 M100 100 L 126 112" stroke="${INK}" stroke-width="${w * 1.2}" stroke-linecap="round"/><circle cx="100" cy="100" r="5" fill="${INK}"/>`;
      svgRaw(svg, m);
    },
    lupa(rc, g, svg, s) {
      g(rc.circle(84, 84, 110, rel(s, AZ)));
      g(rc.circle(84, 84, 86, liso(s, PAPEL)));
      g(rc.polygon([[122, 118], [134, 108], [184, 160], [172, 172]], rel(s, C2, 5)));
    },
    movil(rc, g, svg, s) {
      g(rc.rectangle(56, 14, 88, 172, liso(s, INK)));
      g(rc.rectangle(64, 30, 72, 128, liso(s, PAPEL)));
      g(rc.rectangle(72, 42, 56, 22, rel(s, C1, 5))); g(rc.rectangle(72, 72, 56, 22, rel(s, C2, 5)));
      g(rc.rectangle(72, 102, 56, 22, rel(s, C1, 5)));
      g(rc.line(90, 172, 110, 172, { ...s, stroke: PAPEL }));
    },
    sobre(rc, g, svg, s) {
      g(rc.rectangle(24, 56, 152, 100, rel(s, T1)));
      g(rc.linearPath([[24, 56], [100, 116], [176, 56]], s));
      g(rc.circle(168, 56, 34, liso(s, C2)));
      texto(svg, 168, 57, "1", 22, 0, "#fff");
    },
    calendario(rc, g, svg, s) {
      g(rc.rectangle(24, 34, 152, 140, liso(s, PAPEL)));
      g(rc.rectangle(24, 34, 152, 32, rel(s, C2, 5)));
      g(rc.line(60, 20, 60, 46, s)); g(rc.line(140, 20, 140, 46, s));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
        const x = 46 + i * 36, y = 90 + j * 30;
        if (i === 2 && j === 1) g(rc.circle(x, y, 30, { ...s, stroke: C1, strokeWidth: s.strokeWidth * 1.2 }));
        else g(rc.line(x - 6, y, x + 6, y, fino(s, 0.5)));
      }
    },
    engranajes(rc, g, svg, s) {
      const rueda = (cx, cy, R, n, color) => {
        const pts = [];
        for (let k = 0; k < n * 2; k++) {
          const a = k * Math.PI / n, rr = k % 2 ? R : R * 0.78;
          pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr], [cx + Math.cos(a + Math.PI / n * 0.7) * rr, cy + Math.sin(a + Math.PI / n * 0.7) * rr]);
        }
        g(rc.polygon(pts, rel(s, color, 7)));
        g(rc.circle(cx, cy, R * 0.6, liso(s, PAPEL)));
      };
      rueda(80, 84, 62, 8, C1);
      rueda(146, 150, 40, 7, C2);
    },
    robot(rc, g, svg, s) {
      g(rc.rectangle(46, 54, 108, 90, rel(s, C1, 8)));
      g(rc.rectangle(60, 70, 80, 56, liso(s, PAPEL)));
      g(rc.line(100, 54, 100, 26, s)); g(rc.circle(100, 22, 14, liso(s, C2)));
      g(rc.circle(82, 92, 14, liso(s, INK))); g(rc.circle(118, 92, 14, liso(s, INK)));
      g(rc.curve([[84, 112], [100, 120], [116, 112]], s));
      g(rc.rectangle(64, 150, 72, 36, rel(s, C2, 6)));
    },
    bocadillo(rc, g, svg, s) {
      g(rc.path("M30 40 Q 30 22 50 22 L 160 22 Q 178 22 178 40 L 178 110 Q 178 128 160 128 L 84 128 L 52 162 L 58 128 L 50 128 Q 30 128 30 110 Z", rel(s, T1)));
      for (let k = 0; k < 3; k++) g(rc.line(52, 52 + k * 26, 150 - k * 30, 52 + k * 26, { ...s, stroke: INK }));
    },
    check(rc, g, svg, s) {
      g(rc.circle(100, 100, 150, rel(s, T1)));
      g(rc.linearPath([[62, 102], [90, 132], [142, 70]], { ...s, stroke: C2, strokeWidth: s.strokeWidth * 1.8 }));
    },
    flecha(rc, g, svg, s) {
      const a = { ...s, stroke: C2, strokeWidth: s.strokeWidth * 1.1 };
      g(rc.curve([[20, 150], [60, 160], [110, 120], [130, 70], [170, 40]], a));
      g(rc.line(170, 40, 146, 42, a)); g(rc.line(170, 40, 164, 64, a));
    },
    chispas(rc, g, svg, s) {
      g(rc.line(100, 20, 100, 70, { ...s, stroke: C1 })); g(rc.line(40, 60, 74, 92, { ...s, stroke: C2 }));
      g(rc.line(160, 60, 126, 92, { ...s, stroke: C2 }));
    },
    // ---------- despacho / sector legal ----------
    expedientes(rc, g, svg, s) { // pila de carpetas archivadoras con pestaña, anilla y etiqueta
      const w = s.strokeWidth, L = `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
      const carpeta = (x, y, a, b, tab) => {
        const id = gradId(svg, [a, b], 1, 0);
        return `<rect x="${tab}" y="${y - 9}" width="30" height="12" rx="3" fill="#e4e3fb" ${L}/>`
          + `<rect x="${x}" y="${y}" width="140" height="40" rx="3" fill="url(#${id})" ${L}/>`
          + `<circle cx="${x + 16}" cy="${y + 20}" r="7" fill="#f1f2fc" ${L}/>`
          + `<rect x="${x + 32}" y="${y + 9}" width="98" height="22" rx="2" fill="#f1f2fc" ${L}/>`;
      };
      svgRaw(svg, carpeta(36, 48, AZ, C2, 56) + carpeta(26, 88, C1, AZ, 50) + carpeta(40, 128, C2, AZ, 52)
        + `<path d="M154 150 L 160 150 L 160 156" fill="none" ${L}/><path d="M14 168 L 190 168" ${L}/>`);
    },
    balanza(rc, g, svg, s) { // balanza de la justicia con platillos en degradado
      const w = s.strokeWidth, L = `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
      const col = gradId(svg, [AZ, C2], 1, 0), p1 = gradId(svg, [C1, AZ], 1, 0), p2 = gradId(svg, [C2, AZ], 1, 0);
      const plato = (cx, id) => `<path d="M${cx} 54 L ${cx - 24} 104 M${cx} 54 L ${cx + 24} 104" fill="none" ${L} stroke-width="${w * 0.8}"/>`
        + `<path d="M${cx - 30} 104 L ${cx + 30} 104 C ${cx + 26} 120 ${cx - 26} 120 ${cx - 30} 104 Z" fill="url(#${id})" ${L}/>`;
      svgRaw(svg, `<path d="M30 52 L 170 52" ${L} stroke-width="${w * 1.2}"/>` + plato(42, p1) + plato(158, p2)
        + `<rect x="93" y="36" width="14" height="138" rx="4" fill="url(#${col})" ${L}/>`
        + `<circle cx="100" cy="32" r="9" fill="${C1}" ${L}/>`
        + `<path d="M66 186 C 66 176 76 172 100 172 C 124 172 134 176 134 186 Z" fill="url(#${col})" ${L}/>`);
    },
    mazo(rc, g, svg, s) {
      g(rc.line(86, 86, 164, 164, { ...s, strokeWidth: s.strokeWidth * 2.6 }));
      g(rc.polygon([[96, 34], [122, 60], [60, 122], [34, 96]], rel(s, C2, 6)));
      g(rc.line(70, 48, 108, 86, fino(s))); g(rc.line(48, 70, 86, 108, fino(s)));
      g(rc.rectangle(104, 168, 84, 18, rel(s, C1, 5)));
    },
    documento(rc, g, svg, s) { // documento con firma y sello de validado
      g(rc.polygon([[40, 20], [130, 20], [160, 50], [160, 184], [40, 184]], liso(s, PAPEL)));
      g(rc.linearPath([[130, 20], [130, 50], [160, 50]], s));
      for (let k = 0; k < 5; k++) g(rc.line(58, 66 + k * 18, 140 - (k % 2) * 24, 66 + k * 18, fino(s, 0.5)));
      g(rc.curve([[58, 160], [72, 146], [80, 166], [94, 148], [104, 162], [118, 152]], { ...s, stroke: C2 }));
      g(rc.circle(150, 160, 56, rel(s, C1, 6)));
      g(rc.linearPath([[134, 160], [146, 172], [166, 148]], { ...s, strokeWidth: s.strokeWidth * 1.4 }));
    },
    portatil(rc, g, svg, s) { // portátil con un flujo automático en pantalla
      g(rc.rectangle(34, 30, 132, 92, liso(s, INK)));
      g(rc.rectangle(42, 38, 116, 76, liso(s, PAPEL)));
      g(rc.polygon([[18, 130], [182, 130], [170, 150], [30, 150]], rel(s, C2, 6)));
      g(rc.rectangle(52, 52, 26, 18, rel(s, C1, 4))); g(rc.rectangle(122, 52, 26, 18, rel(s, C2, 4)));
      g(rc.rectangle(87, 84, 26, 18, rel(s, C1, 4)));
      g(rc.line(78, 61, 122, 61, fino(s, 0.5))); g(rc.line(65, 70, 92, 84, fino(s, 0.5))); g(rc.line(135, 70, 108, 84, fino(s, 0.5)));
    },
  };

  window.CX_DIBUJOS = Object.keys(D);
  window.dibujar = function (svg, nombre, o) {
    o = o || {};
    if (!D[nombre]) throw new Error("Dibujo desconocido: " + nombre);
    const rc = rough.svg(svg);
    const g = (n) => svg.appendChild(n);
    SVG = svg;
    const s = { stroke: INK, strokeWidth: (o.sw || 2.6) * 0.62, roughness: 0, bowing: 0, seed: o.seed || 5, disableMultiStroke: true };
    svg.setAttribute("stroke-linejoin", "round"); svg.setAttribute("stroke-linecap", "round");
    D[nombre](rc, g, svg, s, o);
  };
})();
