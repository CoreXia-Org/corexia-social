// Ilustraciones a mano para la variante «boceto» (rough.js, MIT, en assets/vendor), con la paleta de Corexia:
// tinta navy, rellenos rayados en cian y violeta. Cada dibujo se traza en un lienzo de 200x200.
// Uso: dibujar(svg, "nombre", {seed, sw, acento}) — sw = grosor del trazo en unidades del lienzo.
(function () {
  const INK = "#0b1530", C1 = "#17b4f8", C2 = "#7c5cf6", PAPEL = "#f4f6fb";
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

  // Relleno rayado de color + contorno en tinta
  const rel = (s, color, gap) => ({ ...s, fill: color, fillStyle: "hachure", hachureGap: gap || 6, fillWeight: s.strokeWidth * 0.7 });
  const liso = (s, color) => ({ ...s, fill: color, fillStyle: "solid" });
  const fino = (s, k) => ({ ...s, strokeWidth: s.strokeWidth * (k || 0.6) });

  function moneda(rc, g, svg, cx, cy, r, s, color) {
    g(rc.ellipse(cx + 5, cy + 6, r * 2, r * 2, rel(s, color, 5)));
    g(rc.ellipse(cx, cy, r * 2, r * 2, liso(s, PAPEL)));
    g(rc.ellipse(cx, cy, r * 1.6, r * 1.6, fino(s)));
    texto(svg, cx, cy + 2, "€", r * 1.05, -8, INK);
  }

  const D = {
    // ---------- personas ----------
    // Reglas (references/ilustracion.md): cabeza ≈ 1/3 de la figura, cuello, hombros redondeados,
    // ropa rayada en cian o violeta, piel = papel, pelo en tinta rayada densa, cara mínima
    // (ojos punto, cejas, nariz de un trazo, boca) y manos como óvalos simples.
    pensativo(rc, g, svg, s) { // abogado pensando, mano en la barbilla
      g(rc.rectangle(90, 116, 20, 26, liso(s, PAPEL)));
      g(rc.path("M34 200 C 36 160 60 138 100 138 C 140 138 164 160 166 200", rel(s, C2, 6)));
      g(rc.polygon([[84, 138], [116, 138], [100, 166]], liso(s, PAPEL)));
      g(rc.polygon([[96, 148], [104, 148], [107, 186], [100, 194], [93, 186]], rel(s, C1, 3)));
      g(rc.ellipse(67, 88, 10, 16, liso(s, PAPEL))); g(rc.ellipse(133, 88, 10, 16, liso(s, PAPEL)));
      g(rc.ellipse(100, 84, 66, 76, liso(s, PAPEL)));
      g(rc.path("M66 82 C 60 50 82 40 102 42 C 124 44 140 58 134 84 C 128 70 114 62 98 64 C 84 66 72 72 66 82 Z", rel(s, INK, 3)));
      g(rc.circle(88, 88, 7, liso(s, INK))); g(rc.circle(112, 88, 7, liso(s, INK)));
      g(rc.line(81, 78, 94, 76, s)); g(rc.line(106, 74, 119, 79, s));
      g(rc.curve([[100, 90], [97, 99], [102, 100]], fino(s, 0.7)));
      g(rc.curve([[93, 110], [100, 108], [109, 111]], s));
      g(rc.path("M46 200 C 52 174 68 148 86 128 L 110 136 C 96 154 86 176 82 200 Z", rel(s, C2, 5)));
      g(rc.ellipse(98, 122, 26, 20, liso(s, PAPEL)));
      g(rc.line(92, 116, 104, 114, fino(s, 0.5)));
      texto(svg, 160, 40, "?", 34, 12, C1);
      texto(svg, 178, 72, "?", 24, -10, C2);
    },
    contento(rc, g, svg, s) { // persona celebrando con los brazos arriba
      g(rc.rectangle(90, 120, 20, 24, liso(s, PAPEL)));
      g(rc.path("M44 200 C 46 164 66 142 100 142 C 134 142 154 164 156 200", rel(s, C1, 6)));
      g(rc.polygon([[56, 160], [72, 150], [50, 96], [36, 104]], rel(s, C1, 5)));
      g(rc.polygon([[144, 160], [128, 150], [150, 96], [164, 104]], rel(s, C1, 5)));
      g(rc.ellipse(42, 92, 22, 24, liso(s, PAPEL))); g(rc.ellipse(158, 92, 22, 24, liso(s, PAPEL)));
      g(rc.ellipse(100, 88, 64, 74, liso(s, PAPEL)));
      g(rc.path("M68 84 C 64 56 84 46 102 48 C 122 50 136 62 132 86 C 120 74 104 70 90 72 C 80 74 72 78 68 84 Z", rel(s, INK, 3)));
      g(rc.curve([[84, 92], [89, 86], [94, 92]], s)); g(rc.curve([[106, 92], [111, 86], [116, 92]], s));
      g(rc.curve([[100, 96], [98, 102], [102, 103]], fino(s, 0.7)));
      g(rc.path("M88 110 Q 100 124 112 110 Z", liso(s, INK)));
      g(rc.line(26, 64, 18, 52, { ...s, stroke: C2 })); g(rc.line(174, 64, 182, 52, { ...s, stroke: C2 }));
      g(rc.line(100, 30, 100, 18, { ...s, stroke: C1 }));
    },
    abogada(rc, g, svg, s) { // abogada con un documento en la mano
      g(rc.path("M60 134 C 50 96 56 44 100 40 C 144 44 150 96 140 134 Z", rel(s, INK, 3)));
      g(rc.rectangle(90, 116, 20, 26, liso(s, PAPEL)));
      g(rc.path("M36 200 C 38 162 62 140 100 140 C 138 140 162 162 164 200", rel(s, C2, 6)));
      g(rc.polygon([[86, 140], [114, 140], [100, 170]], liso(s, PAPEL)));
      g(rc.line(86, 140, 100, 186, fino(s, 0.8))); g(rc.line(114, 140, 100, 186, fino(s, 0.8)));
      g(rc.ellipse(100, 86, 62, 74, liso(s, PAPEL)));
      g(rc.path("M70 84 C 70 60 86 50 104 52 C 120 54 132 64 130 84 C 118 70 96 66 70 84 Z", rel(s, INK, 3)));
      g(rc.circle(89, 90, 7, liso(s, INK))); g(rc.circle(111, 90, 7, liso(s, INK)));
      g(rc.line(82, 80, 94, 79, s)); g(rc.line(106, 79, 118, 80, s));
      g(rc.curve([[100, 92], [98, 100], [102, 101]], fino(s, 0.7)));
      g(rc.curve([[92, 110], [100, 116], [108, 110]], s));
      g(rc.polygon([[112, 150], [166, 142], [172, 192], [118, 200]], liso(s, PAPEL)));
      for (let k = 0; k < 3; k++) g(rc.line(124, 160 + k * 11, 160, 155 + k * 11, fino(s, 0.5)));
      g(rc.ellipse(118, 172, 22, 26, liso(s, PAPEL)));
    },
    // ---------- objetos de oficina y negocio ----------
    lio(rc, g, svg, s, o) { // nube de dudas: papeles sueltos girando con interrogaciones
      const r = aleatorio(o.seed || 3);
      g(rc.path("M40 120 C 20 120 16 90 40 86 C 36 60 70 50 84 66 C 94 40 136 42 140 70 C 166 64 184 92 164 110 C 176 132 146 146 130 132 C 118 150 82 150 72 134 C 60 146 34 140 40 120 Z", rel(s, C1, 9)));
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
      g(rc.circle(84, 84, 110, rel(s, C1, 10)));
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
      g(rc.rectangle(24, 56, 152, 100, rel(s, C1, 9)));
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
      g(rc.path("M30 40 Q 30 22 50 22 L 160 22 Q 178 22 178 40 L 178 110 Q 178 128 160 128 L 84 128 L 52 162 L 58 128 L 50 128 Q 30 128 30 110 Z", rel(s, C1, 9)));
      for (let k = 0; k < 3; k++) g(rc.line(52, 52 + k * 26, 150 - k * 30, 52 + k * 26, { ...s, stroke: INK }));
    },
    check(rc, g, svg, s) {
      g(rc.circle(100, 100, 150, rel(s, C1, 9)));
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
      g(rc.rectangle(24, 92, 150, 40, rel(s, C1, 7)));
      g(rc.rectangle(36, 56, 140, 40, rel(s, C2, 7)));
      g(rc.rectangle(54, 44, 40, 14, liso(s, PAPEL)));
      g(rc.rectangle(110, 80, 40, 14, liso(s, PAPEL)));
      g(rc.rectangle(46, 116, 40, 14, liso(s, PAPEL)));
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
    const s = { stroke: INK, strokeWidth: o.sw || 2.6, roughness: 1.1, bowing: 1, seed: o.seed || 5, disableMultiStroke: true };
    D[nombre](rc, g, svg, s, o);
  };
})();
