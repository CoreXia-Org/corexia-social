// Dibujos a mano para la variante «boceto» (usa rough.js, MIT, en assets/vendor).
// Cada dibujo se traza en un lienzo de 200x200; el <svg> lo escala al tamaño pedido.
// Uso: dibujar(svg, "nombre", {seed, sw, acento}) — sw = grosor del trazo en unidades del lienzo.
(function () {
  const INK = "#111111", ACC = "#3d4ee8";
  window.CX_ACC = ACC;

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

  function moneda(rc, g, svg, cx, cy, r, s, inclinada) {
    const h = inclinada ? r * 1.2 : r * 2;
    g(rc.ellipse(cx + 5, cy + 6, r * 2, h, { ...s, fill: INK, fillStyle: "hachure", hachureGap: 5, hachureAngle: 60 }));
    g(rc.ellipse(cx, cy, r * 2, h, { ...s, fill: "#f3f2ee", fillStyle: "solid" }));
    g(rc.ellipse(cx, cy, r * 1.6, h * 0.8, { ...s, strokeWidth: s.strokeWidth * 0.6 }));
    if (!inclinada) texto(svg, cx, cy + 2, "€", r * 1.1, -8);
  }

  const D = {
    pensativo(rc, g, svg, s) { // persona pensando, mano en la barbilla
      g(rc.circle(96, 62, 74, s));
      g(rc.ellipse(84, 60, 7, 12, { ...s, fill: INK, fillStyle: "solid" }));
      g(rc.ellipse(108, 60, 7, 12, { ...s, fill: INK, fillStyle: "solid" }));
      g(rc.curve([[74, 44], [82, 40], [90, 44]], s));
      g(rc.curve([[102, 42], [110, 39], [118, 43]], s));
      g(rc.curve([[82, 84], [96, 78], [112, 86]], s));
      g(rc.curve([[64, 76], [60, 88], [70, 94], [82, 92]], s));
      g(rc.line(70, 94, 82, 150, s));
      g(rc.line(98, 99, 102, 168, s));
      g(rc.line(102, 168, 62, 190, s));
      g(rc.line(102, 168, 150, 190, s));
      g(rc.curve([[100, 26], [110, 14], [124, 18]], { ...s, strokeWidth: s.strokeWidth * 0.7 }));
      g(rc.line(14, 192, 186, 192, { ...s, strokeWidth: s.strokeWidth * 0.8 }));
    },
    contento(rc, g, svg, s) { // persona celebrando, brazos arriba
      g(rc.circle(100, 56, 66, s));
      g(rc.ellipse(88, 52, 6, 10, { ...s, fill: INK, fillStyle: "solid" }));
      g(rc.ellipse(112, 52, 6, 10, { ...s, fill: INK, fillStyle: "solid" }));
      g(rc.curve([[84, 68], [100, 80], [116, 68]], s));
      g(rc.line(100, 89, 100, 150, s));
      g(rc.line(100, 104, 56, 64, s)); g(rc.line(100, 104, 146, 64, s));
      g(rc.line(100, 150, 70, 192, s)); g(rc.line(100, 150, 132, 192, s));
      g(rc.line(44, 50, 34, 40, s)); g(rc.line(158, 50, 168, 40, s));
    },
    lio(rc, g, svg, s, o) { // ovillo de dudas con interrogaciones
      const r = aleatorio(o.seed || 3);
      for (let k = 0; k < 8; k++) {
        const pts = [];
        const a0 = r() * Math.PI * 2, rx = 52 + r() * 40, ry = 44 + r() * 36;
        for (let j = 0; j < 7; j++) {
          const a = a0 + j * 1.1;
          pts.push([100 + Math.cos(a) * rx + (r() - 0.5) * 18, 94 + Math.sin(a) * ry + (r() - 0.5) * 18]);
        }
        g(rc.curve(pts, { ...s, strokeWidth: s.strokeWidth * 0.5, roughness: 1.2 }));
      }
      const huecos = [[62, 70], [100, 52], [138, 72], [74, 108], [116, 100], [150, 118], [90, 140], [128, 146], [56, 132]];
      huecos.forEach(([x, y]) => texto(svg, x + (r() - 0.5) * 8, y + (r() - 0.5) * 8, "?", 26 + r() * 8, (r() - 0.5) * 50));
      if (o.cola !== false) g(rc.curve([[100, 170], [92, 182], [106, 192], [124, 196]], { ...s, strokeWidth: s.strokeWidth * 0.6 }));
    },
    monedas(rc, g, svg, s) {
      moneda(rc, g, svg, 150, 40, 30, s, false);
      moneda(rc, g, svg, 70, 70, 26, s, true);
      moneda(rc, g, svg, 120, 140, 42, s, false);
    },
    grafica(rc, g, svg, s, o) { // barras que suben con flecha
      const f = { ...s, fill: INK, fillStyle: "hachure", hachureGap: 6 };
      g(rc.rectangle(40, 130, 30, 50, f));
      g(rc.rectangle(80, 104, 30, 76, f));
      g(rc.rectangle(120, 74, 30, 106, f));
      const a = { ...s, stroke: o.acento ? ACC : INK };
      g(rc.curve([[30, 118], [70, 96], [104, 80], [150, 34]], a));
      g(rc.line(150, 34, 128, 38, a)); g(rc.line(150, 34, 146, 56, a));
      g(rc.line(26, 182, 176, 182, s));
      g(rc.line(160, 20, 170, 10, s)); g(rc.line(168, 30, 182, 26, s));
    },
    bombilla(rc, g, svg, s, o) {
      g(rc.path("M100 30 C 62 30 50 66 64 90 C 74 106 80 112 80 128 L 120 128 C 120 112 126 106 136 90 C 150 66 138 30 100 30 Z", s));
      g(rc.rectangle(82, 132, 36, 12, s)); g(rc.rectangle(86, 148, 28, 10, s));
      g(rc.curve([[90, 112], [92, 86], [100, 78], [108, 86], [110, 112]], { ...s, strokeWidth: s.strokeWidth * 0.6 }));
      const a = { ...s, stroke: o.acento ? ACC : INK };
      g(rc.line(100, 6, 100, 20, a)); g(rc.line(40, 30, 52, 40, a)); g(rc.line(160, 30, 148, 40, a));
      g(rc.line(24, 80, 40, 80, a)); g(rc.line(176, 80, 160, 80, a));
    },
    reloj(rc, g, svg, s) {
      g(rc.circle(100, 104, 140, s));
      g(rc.circle(100, 104, 8, { ...s, fill: INK, fillStyle: "solid" }));
      g(rc.line(100, 104, 100, 56, s)); g(rc.line(100, 104, 134, 120, s));
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        g(rc.line(100 + Math.cos(a) * 58, 104 + Math.sin(a) * 58, 100 + Math.cos(a) * 64, 104 + Math.sin(a) * 64, { ...s, strokeWidth: s.strokeWidth * 0.6 }));
      }
      g(rc.line(60, 30, 44, 18, s)); g(rc.line(140, 30, 156, 18, s));
    },
    lupa(rc, g, svg, s) {
      g(rc.circle(84, 84, 110, s));
      g(rc.curve([[60, 70], [70, 56], [86, 52]], { ...s, strokeWidth: s.strokeWidth * 0.6 }));
      g(rc.polygon([[122, 118], [134, 108], [184, 160], [172, 172]], { ...s, fill: INK, fillStyle: "hachure", hachureGap: 5 }));
    },
    movil(rc, g, svg, s) {
      g(rc.rectangle(56, 14, 88, 172, s));
      g(rc.rectangle(64, 32, 72, 124, { ...s, strokeWidth: s.strokeWidth * 0.6 }));
      g(rc.line(90, 170, 110, 170, s));
      for (let k = 0; k < 4; k++) g(rc.line(72, 50 + k * 22, 72 + 40 + (k % 2) * 16, 50 + k * 22, { ...s, strokeWidth: s.strokeWidth * 0.5 }));
    },
    sobre(rc, g, svg, s) {
      g(rc.rectangle(24, 56, 152, 100, s));
      g(rc.linearPath([[24, 56], [100, 116], [176, 56]], s));
      g(rc.line(24, 156, 82, 104, { ...s, strokeWidth: s.strokeWidth * 0.6 }));
      g(rc.line(176, 156, 118, 104, { ...s, strokeWidth: s.strokeWidth * 0.6 }));
      g(rc.line(160, 30, 172, 18, s)); g(rc.line(176, 42, 192, 38, s));
    },
    calendario(rc, g, svg, s, o) {
      g(rc.rectangle(24, 34, 152, 140, s));
      g(rc.rectangle(24, 34, 152, 30, { ...s, fill: INK, fillStyle: "hachure", hachureGap: 6 }));
      g(rc.line(60, 22, 60, 46, s)); g(rc.line(140, 22, 140, 46, s));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
        const x = 46 + i * 36, y = 88 + j * 30;
        if (i === 2 && j === 1) g(rc.circle(x, y, 30, { ...s, stroke: o.acento ? ACC : INK }));
        else g(rc.line(x - 6, y, x + 6, y, { ...s, strokeWidth: s.strokeWidth * 0.5 }));
      }
    },
    engranajes(rc, g, svg, s) {
      const rueda = (cx, cy, R, n, rot) => {
        const pts = [];
        for (let k = 0; k < n * 2; k++) {
          const a = rot + k * Math.PI / n, rr = k % 2 ? R : R * 0.78;
          pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr], [cx + Math.cos(a + Math.PI / n * 0.7) * rr, cy + Math.sin(a + Math.PI / n * 0.7) * rr]);
        }
        g(rc.polygon(pts, s));
        g(rc.circle(cx, cy, R * 0.6, s));
      };
      rueda(80, 84, 62, 8, 0);
      rueda(146, 150, 40, 7, 0.3);
    },
    robot(rc, g, svg, s, o) {
      g(rc.rectangle(46, 54, 108, 90, s));
      g(rc.line(100, 54, 100, 26, s));
      g(rc.circle(100, 22, 14, { ...s, fill: o.acento ? ACC : INK, fillStyle: "solid", stroke: o.acento ? ACC : INK }));
      g(rc.circle(76, 92, 24, s)); g(rc.circle(124, 92, 24, s));
      g(rc.circle(76, 92, 6, { ...s, fill: INK, fillStyle: "solid" })); g(rc.circle(124, 92, 6, { ...s, fill: INK, fillStyle: "solid" }));
      g(rc.rectangle(74, 118, 52, 12, s));
      g(rc.line(46, 100, 30, 100, s)); g(rc.line(154, 100, 170, 100, s));
      g(rc.rectangle(64, 150, 72, 36, s));
    },
    bocadillo(rc, g, svg, s) {
      g(rc.path("M30 40 Q 30 22 50 22 L 160 22 Q 178 22 178 40 L 178 110 Q 178 128 160 128 L 84 128 L 52 162 L 58 128 L 50 128 Q 30 128 30 110 Z", s));
      for (let k = 0; k < 3; k++) g(rc.line(52, 52 + k * 26, 150 - k * 30, 52 + k * 26, { ...s, strokeWidth: s.strokeWidth * 0.6 }));
    },
    check(rc, g, svg, s, o) {
      const a = { ...s, stroke: o.acento === false ? INK : ACC };
      g(rc.circle(100, 100, 150, a));
      g(rc.linearPath([[62, 102], [90, 132], [142, 70]], { ...a, strokeWidth: s.strokeWidth * 1.4 }));
    },
    flecha(rc, g, svg, s, o) {
      const a = { ...s, stroke: o.acento === false ? INK : ACC };
      g(rc.curve([[20, 150], [60, 160], [110, 120], [130, 70], [170, 40]], a));
      g(rc.line(170, 40, 146, 42, a)); g(rc.line(170, 40, 164, 64, a));
    },
    chispas(rc, g, svg, s) {
      g(rc.line(100, 20, 100, 70, s)); g(rc.line(40, 60, 74, 92, s)); g(rc.line(160, 60, 126, 92, s));
    },
  };

  window.CX_DIBUJOS = Object.keys(D);
  window.dibujar = function (svg, nombre, o) {
    o = o || {};
    if (!D[nombre]) throw new Error("Dibujo desconocido: " + nombre);
    const rc = rough.svg(svg);
    const g = (n) => svg.appendChild(n);
    const s = { stroke: INK, strokeWidth: o.sw || 2.6, roughness: 1.1, bowing: 1, seed: o.seed || 5, disableMultiStroke: true, disableMultiStrokeFill: true };
    D[nombre](rc, g, svg, s, o);
  };
})();
