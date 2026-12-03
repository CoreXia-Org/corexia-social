// Ilustraciones vectoriales planas para la variante «boceto» (rough.js con roughness 0, MIT, en assets/vendor),
// con la paleta de Corexia: contorno navy uniforme, rellenos lisos en azul, violeta y cian, piel y papel en blanco.
// Cada dibujo se traza en un lienzo de 200x200.
// Uso: dibujar(svg, "nombre", {seed, sw, acento}) — sw = grosor del trazo en unidades del lienzo.
(function () {
  const INK = "#0b1530", C1 = "#17b4f8", C2 = "#7c5cf6", AZ = "#5b6cf6", PAPEL = "#ffffff";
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
  const rel = (s, color) => ({ ...s, fill: color, fillStyle: "solid" });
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

  // Busto común: cuello, traje con solapas, camisa, corbata opcional, orejas, cara y pelo.
  // o = {pelo: "corto"|"melena", corbata, traje: [colorA, colorB], cara: {...}, dy}
  function busto(rc, g, svg, s, o) {
    const dy = o.dy || 0, P = (pts) => mover(pts, dy), Y = (v) => v + dy;
    if (o.pelo === "melena") g(rc.path(`M70 ${Y(140)} C 56 ${Y(134)} 54 ${Y(116)} 58 ${Y(98)} C 52 ${Y(64)} 70 ${Y(40)} 100 ${Y(40)} C 130 ${Y(40)} 148 ${Y(64)} 142 ${Y(98)} C 146 ${Y(116)} 144 ${Y(134)} 130 ${Y(140)} Z`, rel(s, INK)));
    g(rc.polygon(P([[88, 106], [112, 106], [112, 146], [88, 146]]), liso(s, PAPEL)));
    g(rc.path(`M89.5 ${Y(117)} Q 100 ${Y(128)} 110.5 ${Y(117)} L 110.5 ${Y(128)} Q 100 ${Y(136)} 89.5 ${Y(128)} Z`, plano(s, SOMBRA)));
    const [ta, tb] = o.traje || [C2, AZ];
    g(rc.path(`M24 200 C 26 ${Y(170)} 46 ${Y(150)} 82 ${Y(142)} L 118 ${Y(142)} C 154 ${Y(150)} 174 ${Y(170)} 176 200 Z`, { ...s, fill: grad(svg, ta, tb), fillStyle: "solid" }));
    g(rc.polygon(P([[82, 142], [118, 142], [100, 186]]), liso(s, PAPEL)));
    if (o.corbata) {
      g(rc.polygon(P([[95, 147], [105, 147], [103.5, 155], [96.5, 155]]), liso(s, C1)));
      g(rc.polygon(P([[96.5, 155], [103.5, 155], [107, 182], [100, 190], [93, 182]]), liso(s, C1)));
    }
    const cuello = [[82, 142], [91, 135], [100, 151]];
    g(rc.polygon(P(cuello), liso(s, PAPEL))); g(rc.polygon(P(espejo(cuello)), liso(s, PAPEL)));
    const solapa = [[82, 143], [70, 152], [80, 161], [74, 166], [98, 200]];
    g(rc.polygon(P(solapa), rel(s, T2))); g(rc.polygon(P(espejo(solapa)), rel(s, T2)));
    // cabeza
    if (o.pelo !== "melena") { g(rc.ellipse(73, Y(88), 11, 18, liso(s, PAPEL))); g(rc.ellipse(127, Y(88), 11, 18, liso(s, PAPEL))); }
    g(rc.path(`M74 ${Y(80)} C 74 ${Y(56)} 86 ${Y(46)} 100 ${Y(46)} C 114 ${Y(46)} 126 ${Y(56)} 126 ${Y(80)} C 126 ${Y(103)} 114 ${Y(119)} 100 ${Y(119)} C 86 ${Y(119)} 74 ${Y(103)} 74 ${Y(80)} Z`, liso(s, PAPEL)));
    if (o.pelo === "melena") {
      g(rc.path(`M73 ${Y(88)} C 66 ${Y(58)} 80 ${Y(40)} 102 ${Y(40)} C 124 ${Y(40)} 136 ${Y(58)} 127 ${Y(88)} C 124 ${Y(72)} 114 ${Y(62)} 100 ${Y(58)} C 96 ${Y(68)} 84 ${Y(78)} 73 ${Y(88)} Z`, rel(s, INK)));
      g(rc.path(`M86 ${Y(48)} C 96 ${Y(43)} 110 ${Y(43)} 118 ${Y(49)}`, { ...fino(s, 0.8), stroke: PELO2 }));
    } else {
      g(rc.path(`M72 ${Y(86)} C 65 ${Y(62)} 71 ${Y(42)} 90 ${Y(35)} C 102 ${Y(31)} 114 ${Y(28)} 124 ${Y(34)} C 135 ${Y(42)} 135 ${Y(60)} 128 ${Y(86)} C 127 ${Y(73)} 124 ${Y(65)} 119 ${Y(60)} C 108 ${Y(64)} 92 ${Y(64)} 82 ${Y(58)} C 77 ${Y(66)} 74 ${Y(75)} 72 ${Y(86)} Z`, rel(s, INK)));
      g(rc.path(`M90 ${Y(41)} C 100 ${Y(36)} 112 ${Y(35)} 121 ${Y(41)}`, { ...fino(s, 0.8), stroke: PELO2 }));
    }
    cara(rc, g, s, o.cara || {}, dy);
  }

  // Cara sobria: cejas, ojos pequeños, nariz de un trazo y boca corta
  function cara(rc, g, s, c, dy) {
    const Y = (v) => v + dy, mx = c.mirada || 0, my = c.miradaY || 0, ci = c.cejaI || 0, cd = c.cejaD || 0;
    const ceja = { ...s, strokeWidth: s.strokeWidth * 1.1 };
    g(rc.path(`M82 ${Y(71 + ci)} Q 88 ${Y(68 + ci)} 94 ${Y(70 + ci)}`, ceja));
    g(rc.path(`M106 ${Y(70 + cd)} Q 112 ${Y(68 + cd)} 118 ${Y(71 + cd)}`, ceja));
    if (c.ojos === "cerrados") {
      g(rc.path(`M83 ${Y(84)} Q 88 ${Y(79)} 93 ${Y(84)}`, s)); g(rc.path(`M107 ${Y(84)} Q 112 ${Y(79)} 117 ${Y(84)}`, s));
    } else {
      g(rc.ellipse(88 + mx, Y(82 + my), 5.5, 7, plano(s, INK)));
      g(rc.ellipse(112 + mx, Y(82 + my), 5.5, 7, plano(s, INK)));
      g(rc.path(`M83 ${Y(78)} Q 88 ${Y(75.5)} 93 ${Y(77.5)}`, fino(s, 0.55))); g(rc.path(`M107 ${Y(77.5)} Q 112 ${Y(75.5)} 117 ${Y(78)}`, fino(s, 0.55)));
    }
    g(rc.path(`M101 ${Y(87)} Q 97 ${Y(97)} 102 ${Y(98)}`, fino(s, 0.75)));
    if (c.boca === "sonrisa") g(rc.path(`M90 ${Y(104)} Q 100 ${Y(115)} 110 ${Y(104)} Z`, liso(fino(s, 0.8), INK)));
    else if (c.boca === "suave") g(rc.path(`M93 ${Y(106)} Q 100 ${Y(111)} 107 ${Y(106)}`, fino(s, 0.85)));
    else g(rc.path(`M95 ${Y(108)} Q 101 ${Y(106)} 107 ${Y(108)}`, fino(s, 0.85)));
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
    pensativo(rc, g, svg, s) { // profesional pensando: mano bajo la barbilla, mirada arriba, burbuja con «?»
      busto(rc, g, svg, s, { pelo: "corto", corbata: true, cara: { mirada: 2, miradaY: -2, cejaD: -4, boca: "duda" } });
      // brazo cruzado hacia la barbilla
      g(rc.path("M46 200 C 54 178 70 156 86 140 L 110 150 C 98 168 86 186 82 200 Z", { ...s, fill: grad(svg, AZ, C2, 1, 0), fillStyle: "solid" }));
      g(rc.polygon([[85, 141], [110, 151], [114, 142], [89, 132]], liso(s, PAPEL)));
      // puño con el índice apoyado en la barbilla
      g(rc.path("M88 129 C 87 121 93 116 100 116 L 111 116 C 117 116 118 122 114 124.5 C 119 126 119 132 114 133 C 118 135 116 141 110 141 L 97 141 C 91 141 88 136 88 129 Z", liso(s, PAPEL)));
      g(rc.path("M93 122 Q 101 119.5 108 121", fino(s, 0.6)));
      // burbujas de pensamiento
      g(rc.circle(140, 50, 7, liso(fino(s, 0.8), PAPEL))); g(rc.circle(151, 38, 11, liso(fino(s, 0.8), PAPEL)));
      g(rc.circle(174, 20, 34, liso(s, PAPEL)));
      texto(svg, 174, 21, "?", 24, 0, C2);
    },
    contento(rc, g, svg, s) { // persona celebrando con los brazos arriba
      const manga = { ...s, fill: grad(svg, C1, AZ, 0, 1), fillStyle: "solid" };
      const brazo = [[56, 168], [76, 154], [54, 98], [36, 106]];
      g(rc.polygon(brazo, manga)); g(rc.polygon(espejo(brazo), manga));
      const puno = [[36, 106], [54, 98], [52, 92], [35, 99]];
      g(rc.polygon(puno, liso(s, PAPEL))); g(rc.polygon(espejo(puno), liso(s, PAPEL)));
      g(rc.ellipse(43, 84, 20, 22, liso(s, PAPEL))); g(rc.ellipse(157, 84, 20, 22, liso(s, PAPEL)));
      busto(rc, g, svg, s, { pelo: "corto", traje: [C1, AZ], dy: 6, cara: { ojos: "cerrados", boca: "sonrisa", cejaI: -3, cejaD: -3 } });
      g(rc.line(24, 56, 16, 44, { ...s, stroke: C2 })); g(rc.line(176, 56, 184, 44, { ...s, stroke: C2 }));
      g(rc.line(100, 24, 100, 12, { ...s, stroke: C1 }));
    },
    abogada(rc, g, svg, s) { // abogada con un documento en la mano
      busto(rc, g, svg, s, { pelo: "melena", cara: { boca: "suave" } });
      g(rc.polygon([[112, 150], [166, 142], [172, 192], [118, 200]], liso(s, PAPEL)));
      for (let k = 0; k < 3; k++) g(rc.line(126, 160 + k * 11, 160, 155 + k * 11, { ...fino(s, 0.5), stroke: k ? INK : C2 }));
      g(rc.path("M108 178 C 106 168 114 162 122 164 L 128 166 C 132 168 132 174 128 176 C 132 180 130 186 124 186 L 114 186 C 110 186 108 182 108 178 Z", liso(s, PAPEL)));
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
    reloj(rc, g, svg, s) {
      g(rc.circle(100, 106, 146, rel(s, C1, 9)));
      g(rc.circle(100, 106, 116, liso(s, PAPEL)));
      g(rc.line(100, 106, 100, 64, s)); g(rc.line(100, 106, 130, 120, { ...s, stroke: C2 }));
      g(rc.circle(100, 106, 8, liso(s, INK)));
      g(rc.line(56, 30, 40, 18, s)); g(rc.line(144, 30, 160, 18, s));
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
    expedientes(rc, g, svg, s) { // pila de carpetas con pestañas
      g(rc.rectangle(30, 128, 140, 40, rel(s, C2, 7)));
      g(rc.rectangle(24, 92, 150, 40, rel(s, AZ)));
      g(rc.rectangle(36, 56, 140, 40, rel(s, C2, 7)));
      g(rc.rectangle(54, 44, 40, 14, liso(s, PAPEL)));
      g(rc.rectangle(110, 80, 40, 14, liso(s, PAPEL)));
      g(rc.rectangle(46, 116, 40, 14, liso(s, PAPEL)));
      [[50, 76], [38, 112], [44, 148]].forEach(([x, y]) => g(rc.circle(x, y, 10, liso(fino(s, 0.8), PAPEL))));
      [[66, 72, 160], [56, 108, 150], [62, 144, 154]].forEach(([x, y, x2]) => g(rc.rectangle(x, y, x2 - x - 20, 10, plano(s, PAPEL))));
      g(rc.line(16, 170, 186, 170, s));
    },
    balanza(rc, g, svg, s) {
      g(rc.line(100, 30, 100, 168, s));
      g(rc.rectangle(70, 166, 60, 14, rel(s, C2, 4)));
      g(rc.line(34, 50, 166, 50, s)); g(rc.circle(100, 30, 14, liso(s, C1)));
      const plato = (cx, color) => {
        g(rc.line(cx, 50, cx - 26, 104, fino(s))); g(rc.line(cx, 50, cx + 26, 104, fino(s)));
        g(rc.path(`M${cx - 32} 104 Q ${cx} 136 ${cx + 32} 104 Z`, rel(s, color, 5)));
      };
      plato(40, C1); plato(160, C2);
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
    const s = { stroke: INK, strokeWidth: o.sw || 2.6, roughness: 0, bowing: 0, seed: o.seed || 5, disableMultiStroke: true };
    svg.setAttribute("stroke-linejoin", "round"); svg.setAttribute("stroke-linecap", "round");
    D[nombre](rc, g, svg, s, o);
  };
})();
