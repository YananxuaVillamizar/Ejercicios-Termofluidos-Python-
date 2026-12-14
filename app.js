const $ = id => document.getElementById(id);
const fmt = (x, d = 2) => x.toLocaleString('es-CO', {minimumFractionDigits: d, maximumFractionDigits: d});
const C = {ac: '#2f7bff', ac2: '#6aa8ff', tx: '#e9eef7', mu: '#8d9ab0', ok: '#2fd47a', warn: '#ffb020', bad: '#ff5a6e', muro: '#4a566d'};

/* ---------- utilidades de dibujo ---------- */
const linea = (x1, y1, x2, y2, c, w = 1, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const rect = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${f}" ${extra}/>`;
const txt = (x, y, t, extra = '') => `<text x="${x}" y="${y}" ${extra}>${t}</text>`;
const path = (d, f = 'none', s = 'none', w = 1, extra = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${extra}/>`;
const punta = (x, y, a, c, L = 10) => `<polygon points="${x},${y} ${x - L * Math.cos(a - .38)},${y - L * Math.sin(a - .38)} ${x - L * Math.cos(a + .38)},${y - L * Math.sin(a + .38)}" fill="${c}"/>`;
const flecha = (x1, y1, x2, y2, c, w = 3) => {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) return '';
  const a = Math.atan2(y2 - y1, x2 - x1), s = Math.min(6 + w * 2, L);
  return linea(x1, y1, x2 - Math.cos(a) * s * .7, y2 - Math.sin(a) * s * .7, c, w) + punta(x2, y2, a, c, s);
};
// cota de plano: linea con dos puntas y texto; se pinta ambar si cambió respecto al libro
const cota = (x1, y1, x2, y2, t, cambio, dx = 8, dy = 5, ancla = 'start') => {
  const a = Math.atan2(y2 - y1, x2 - x1), c = cambio ? C.warn : C.mu;
  const s = Math.min(8, Math.hypot(x2 - x1, y2 - y1) / 2);
  return linea(x1, y1, x2, y2, c, 1) + punta(x2, y2, a, c, s) + punta(x1, y1, a + Math.PI, c, s) +
    txt((x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, t, `class="cota${cambio ? ' cambio' : ''}" text-anchor="${ancla}"`);
};
const rayado = id => `<defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#232c3d"/><line x1="0" y1="0" x2="0" y2="8" stroke="#66748f" stroke-width="2"/></pattern></defs>`;

/* ---------- controles y tarjetas ---------- */
const vals = sec => {
  const o = {}, base = {};
  document.querySelectorAll(`#${sec} [data-p]`).forEach(e => {
    o[e.dataset.p] = +e.value; base[e.dataset.p] = +e.defaultValue;
    const out = e.parentElement.querySelector('output');
    out.textContent = fmt(+e.value, +e.dataset.d || 0);
    out.style.color = Math.abs(+e.value - +e.defaultValue) > .006 ? C.warn : '';
  });
  return [o, base];
};
// l: [nombre, valor, valorDelLibro, decimales, unidad]
const tarjetas = (id, l) => $(id).innerHTML = l.map(([k, v, b, d, u]) => {
  if (typeof v === 'string') return `<div class="kpi"><span>${k}</span><b>${v}</b><i></i></div>`;
  const dif = typeof b === 'number' && b !== 0 ? (v - b) / Math.abs(b) * 100 : 0, c = Math.abs(dif) > .05;
  return `<div class="kpi${c ? ' cambio' : ''}"><span>${k}</span><b>${fmt(v, d)} ${u}</b><i>${c ? (dif > 0 ? '▲ ' : '▼ ') + fmt(Math.abs(dif), 1) + ' % · original ' + fmt(b, d) : typeof b === 'number' ? 'igual al enunciado' : ''}</i></div>`;
}).join('');

/* ================= Ejercicio 1: tanque de la figura 4.51 ================= */
/* longitud del arco s = R·θ: mover s cambia θ (R fijo); mover R o θ actualiza s */
const e1in = k => document.querySelector(`#e1 [data-p=${k}]`);
function enlazarArco(origen) {
  const r = e1in('r'), th = e1in('th'), la = e1in('la');
  if (origen === 'la') th.value = +la.value / +r.value * 180 / Math.PI;
  else {
    if (origen === 'th') th.value = Math.round(+th.value);
    la.min = +r.value * 10 * Math.PI / 180; la.max = +r.value * 60 * Math.PI / 180;
    la.value = +r.value * +th.value * Math.PI / 180;
  }
}
function dib1() {
  const [p, b] = vals('e1'), r = ej1(p), r0 = ej1(b);
  const k = 31, Ox = 170, top = 52, X = x => Ox + x * k, Y = d => top + d * k;
  const t = p.th * Math.PI / 180, xL = -2.2, xR = r.xB + 1.1, yR = r.hB - .75;
  const arcoPts = (q, rr) => Array.from({length: 41}, (_, i) => { const a = q.th * Math.PI / 180 * i / 40; return [X(q.r * Math.sin(a)), Y(q.h + q.r * Math.cos(a))]; });
  const ap = arcoPts(p), S = a => a.map(q => q.join(',')).join(' L');
  // contorno interior del tanque, como en el libro
  const dentro = `M${X(xL)},${Y(0)} L${X(xR)},${Y(0)} L${X(xR)},${Y(yR)} L${S(ap.slice().reverse())} L${X(xL)},${Y(r.hA)} Z`;
  const muro = `M${X(xL) - 12},${Y(0) - 10} L${X(xL)},${Y(0) - 10} L${X(xL)},${Y(r.hA)} L${X(0)},${Y(r.hA)} L${X(0)},${Y(r.hA) + 12} L${X(xL) - 12},${Y(r.hA) + 12} Z ` +
    `M${X(xR)},${Y(0) - 10} L${X(xR) + 12},${Y(0) - 10} L${X(xR) + 12},${Y(yR) + 6} L${X(r.xB) + 8},${Y(r.hB) + 12} L${X(r.xB)},${Y(r.hB)} L${X(xR)},${Y(yR)} Z`;
  const liquido = p.sg < .9 ? '#d99a1e' : p.sg <= 1.05 ? '#2f7bff' : '#7d4cff';
  let s = rayado('r1p') + path(dentro, liquido, 'none', 1, `opacity="${.18 + .22 * p.sg}"`);
  s += path(muro, 'url(#r1p)', C.tx, 1.5);
  // tapa con tubo de venteo
  s += rect(X(xL) - 12, Y(0) - 18, X(xR) - X(xL) + 24, 8, C.muro) + rect(X(0) - 5, Y(0) - 32, 10, 14, C.muro) + rect(X(0) - 11, Y(0) - 37, 22, 6, C.muro);
  // superficie libre
  s += linea(X(xL), Y(0) + 1, X(xR), Y(0) + 1, C.ac2, 2) + [10, 7, 4].map((w, i) => linea(X(xR) - 30 - w * 2, Y(0) + 7 + i * 5, X(xR) - 30 + w * 2, Y(0) + 7 + i * 5, C.ac2, 1.5)).join('');
  s += txt(X(xR) - 6, Y(0) + 40, 'Gasolina' + (p.sg === b.sg ? '' : ' (modificada)'), 'text-anchor="end"') +
    txt(X(xR) - 6, Y(0) + 58, 'sg = ' + fmt(p.sg), `text-anchor="end"${p.sg !== b.sg ? ' fill="#ffb020"' : ''}`);
  // contorno del libro como referencia
  const movido = ['h', 'r', 'th'].some(q => p[q] !== b[q]);
  if (movido) s += path('M' + S(arcoPts(b)), 'none', C.mu, 2, 'stroke-dasharray="3 5"');
  // superficie curva con su longitud
  s += path('M' + S(ap), 'none', C.tx, 6);
  // presion sobre el arco (escala fija: 0,55 px por kPa)
  for (let i = 0; i <= 8; i++) {
    const a = t * i / 8, d = p.h + p.r * Math.cos(a), L = r.g * d * .55;
    const x = X(p.r * Math.sin(a)), y = Y(d);
    s += flecha(x - L * Math.sin(a), y - L * Math.cos(a), x - 3 * Math.sin(a), y - 3 * Math.cos(a), '#ffd27a', 1.6);
  }
  // O, radios, angulo y cotas del enunciado
  const O = [X(0), Y(p.h)];
  s += linea(O[0], O[1], X(0), Y(r.hA) + 26, C.tx, 1, 'stroke-dasharray="10 4 2 4"') +
    linea(O[0], O[1], X((p.r + 1.25) * Math.sin(t)), Y(p.h + (p.r + 1.25) * Math.cos(t)), C.tx, 1, 'stroke-dasharray="10 4 2 4"') +
    linea(O[0] - 9, O[1], O[0] + 9, O[1], C.tx, 1.5) + txt(O[0] + 10, O[1] - 7, 'O') + linea(X(-1.5), O[1], O[0] - 10, O[1], C.mu, 1);
  s += cota(X(-1.2), Y(0) + 2, X(-1.2), O[1], fmt(p.h) + ' m', p.h !== b.h);
  s += cota(X(-1.2), O[1], X(-1.2), Y(r.hA), fmt(p.r) + ' m', p.r !== b.r);
  const ra = p.r * .34 * k;
  s += path(`M${O[0]},${O[1] + ra} A${ra},${ra} 0 0 0 ${O[0] + ra * Math.sin(t)},${O[1] + ra * Math.cos(t)}`, 'none', p.th !== b.th ? C.warn : C.mu, 1.2) +
    txt(O[0] + ra * Math.sin(t) + 8, O[1] + ra * Math.cos(t), fmt(p.th, 0) + '°', `class="cota${p.th !== b.th ? ' cambio' : ''}"`);
  // longitud del arco, acotada por fuera de la superficie
  const L = p.r * t, L0 = b.r * b.th * Math.PI / 180, ce = Math.abs(L - L0) > .005, col = ce ? C.warn : C.tx, ro = (p.r + .85) * k;
  const fin = [O[0] + ro * Math.sin(t), O[1] + ro * Math.cos(t)];
  s += path(`M${O[0]},${O[1] + ro} A${ro},${ro} 0 0 0 ${fin}`, 'none', col, 1.5) + punta(fin[0], fin[1], -t, col, 8) + punta(O[0], O[1] + ro, Math.PI, col, 8);
  s += txt(O[0] + (ro + 22) * Math.sin(t / 2), O[1] + (ro + 22) * Math.cos(t / 2) + 8, 'arco = ' + fmt(L) + ' m', `class="cota${ce ? ' cambio' : ''}"`);
  s += txt(X(0) - 8, Y(r.hA) + 30, 'A', 'text-anchor="end"') + txt(X(r.xB) + 14, Y(r.hB) + 9, movido ? '' : 'B');
  // linea de accion de la resultante: pasa por O
  const be = r.beta * Math.PI / 180, P = [X(p.r * Math.sin(be)), Y(p.h + p.r * Math.cos(be))];
  s += linea(O[0], O[1], P[0], P[1], C.bad, 1.5, 'stroke-dasharray="6 4"') + `<circle cx="${P[0]}" cy="${P[1]}" r="6" fill="${C.bad}" stroke="#fff"/>`;
  $('s1').innerHTML = s;
  // diagrama de fuerzas, escala fija
  const e = 430 / 960, F = (q, dash) => {
    const o = [170, 62], h = q.FH * e, v = q.FV * e, m = Math.min(1, 400 / h || 1, 440 / v || 1);
    const tip = [o[0] + h * m, o[1] + v * m];
    if (dash) return path(`M${o} L${tip[0]},${o[1]} L${tip} Z`, 'none', C.mu, 1.2, 'stroke-dasharray="3 5"');
    const f = Math.atan2(q.FV, q.FH), ra = 36;
    return flecha(o[0], o[1], tip[0], o[1], C.warn, 4) + flecha(tip[0], o[1], tip[0], tip[1], C.ok, 4) + flecha(o[0], o[1], tip[0], tip[1], C.bad, 5) +
      path(`M${o[0] + ra},${o[1]} A${ra},${ra} 0 0 1 ${o[0] + ra * Math.cos(f)},${o[1] + ra * Math.sin(f)}`, 'none', C.tx, 1.8) +
      txt(o[0] + 62 * h / v + 7, o[1] + 62, 'φ = ' + fmt(q.phi, 1) + '°', 'class="cota"') +
      txt((o[0] + tip[0]) / 2, o[1] - 12, 'F_H = ' + fmt(q.FH, 1) + ' kN', 'text-anchor="middle" fill="#ffb020"') +
      txt(tip[0] + 12, (o[1] + tip[1]) / 2, 'F_V = ' + fmt(q.FV, 1) + ' kN') +
      txt((o[0] + tip[0]) / 2 - 14, (o[1] + tip[1]) / 2 + 12, 'F_R = ' + fmt(q.FR, 1), 'text-anchor="end"') +
      (m < 1 ? txt(170, 530, 'vectores reducidos para que quepan', 'class="mu"') : '');
  };
  $('f1').innerHTML = txt(16, 24, 'TRIÁNGULO DE FUERZAS (punteado = libro)', 'class="mu"') + F(r0, true) + F(r);
  dibPlaca(p, b);
  tarjetas('r1', [['Longitud del arco', p.r * t, b.r * b.th * Math.PI / 180, 2, 'm'], ['F horizontal', r.FH, r0.FH, 1, 'kN'], ['F vertical', r.FV, r0.FV, 1, 'kN'], ['Resultante', r.FR, r0.FR, 1, 'kN'],
    ['Ángulo φ', r.phi, r0.phi, 1, '°'], ['Área sobre el arco', r.area, r0.area, 2, 'm²'], ['Posición de F_V desde O', r.xfv, r0.xfv, 3, 'm']]);
}

// la superficie curva vista en 3D: el arco (R·θ) y el ancho w son dos medidas perpendiculares
function dibPlaca(p, b) {
  const k = 34, t = p.th * Math.PI / 180, ox = 270, oy = 312, kx = -.45, ky = .62;
  const arco = p.r * t, arco0 = b.r * b.th * Math.PI / 180;
  const P = (s, w) => { const a = s / p.r; return [ox + (p.r * Math.sin(a) + w * kx) * k, oy - (p.r * (1 - Math.cos(a)) + w * ky) * k]; };
  const curva = w => Array.from({length: 41}, (_, i) => P(arco * i / 40, w));
  const d = a => 'M' + a.map(q => q.join(',')).join(' L');
  let g = txt(16, 22, 'LA SUPERFICIE CURVA EN 3D · cada cuadro mide 1 m', 'class="mu"');
  g += path(d([...curva(0), ...curva(p.w).reverse()]) + ' Z', '#24598f', 'none');
  for (let s = 1; s < arco; s++) g += linea(...P(s, 0), ...P(s, p.w), '#6aa8ff', 1);
  for (let w = 1; w < p.w; w++) g += path(d(curva(w)), 'none', '#6aa8ff', 1);
  const cA = Math.abs(arco - arco0) > .005, cW = p.w !== b.w;
  g += path(d(curva(p.w)), 'none', C.tx, 2) + linea(...P(arco, 0), ...P(arco, p.w), C.tx, 2);
  g += path(d(curva(0)), 'none', cA ? C.warn : C.ok, 5) + linea(...P(0, 0), ...P(0, p.w), cW ? C.warn : C.tx, 4);
  const m = P(arco / 2, 0), n = P(0, p.w / 2);
  g += txt(m[0] + 4, m[1] + 30, 'arco = R·θ = ' + fmt(arco) + ' m', `class="cota${cA ? ' cambio' : ''}"`);
  g += txt(n[0] - 10, n[1] - 6, 'ancho w = ' + fmt(p.w) + ' m', `class="cota${cW ? ' cambio' : ''}" text-anchor="end"`);
  g += txt(...P(0, 0).map((v, i) => v + (i ? 20 : -6)), 'A') + txt(...P(arco, 0).map((v, i) => v + (i ? 8 : 10)), 'B');
  $('g1').innerHTML = g;
}

/* ================= Ejercicio 2: figura 3-16 del Schaum ================= */
let sim2, sim2b, timer;
function dib2(recalc = true) {
  const [p, b] = vals('e2');
  if (recalc || !sim2) { sim2 = ej2(p); sim2b = ej2(b); }
  const s = sim2, av = +$('avance').value / 1000, n = Math.round(av * (s.pts.length - 1)), c = s.pts[n];
  const ky = 4.6, base = 455, x0 = 92, an = 300;
  const altura = c.v * s.m / s.A * 1000;              // mm de agua (liquido + vapor)
  const liqmm = c.x === null ? 0 : Math.max(0, (1 - c.x) * s.m * satT(c.T).vf / s.A * 1000);
  const y = base - altura * ky, ytope = base - (36.4 + p.gap) * ky, gp = 26 + p.mp * .09;
  let g = rayado('r2p');
  g += rect(x0, y, an, base - y, '#6aa8ff', `opacity="${.10 + .45 * Math.min(1, c.P / 1.8e6)}"`);
  // moleculas de vapor: mas cantidad y mas rapidas al calentar
  const nm = Math.round(16 + 150 * (c.x === null ? 1 : c.x));
  for (let i = 0; i < nm; i++) g += `<circle class="mol" data-i="${i}" r="2.4" fill="#cfe0ff" opacity=".75"/>`;
  g += rect(x0, base - Math.max(liqmm * ky, liqmm > 0 ? 2 : 0), an, Math.max(liqmm * ky, liqmm > 0 ? 2 : 0), C.ac);
  g += rect(x0 + 1, y - gp, an - 2, gp, '#8793aa', `stroke="${C.tx}" stroke-width="1.5"`) +
    txt(x0 + an / 2, y - gp / 2 + 5, 'Pistón ' + fmt(p.mp, 0) + ' kg', `text-anchor="middle" style="fill:#06080c;font-weight:600"`);
  // paredes, fondo y topes
  const alto = 30;
  g += rect(x0 - 16, alto, 16, base - alto + 16, 'url(#r2p)', `stroke="${C.tx}"`) + rect(x0 + an, alto, 16, base - alto + 16, 'url(#r2p)', `stroke="${C.tx}"`) +
    rect(x0, base, an, 16, 'url(#r2p)', `stroke="${C.tx}"`);
  const yt = ytope - gp;
  g += rect(x0, yt - 9, 14, 9, C.bad) + rect(x0 + an - 14, yt - 9, 14, 9, C.bad) + txt(x0 + 20, yt - 10, 'tope', 'class="mu"');
  // cotas como en el libro (ahora dinamicas)
  const cx = x0 + an + 42;
  const libre = p.gap - (altura - 36.4);
  if (libre > .5) g += cota(cx, yt, cx, y - gp, fmt(libre, 1) + ' mm', p.gap !== b.gap || libre < 19.9);
  g += cota(cx, y, cx, base, fmt(altura, 1) + ' mm', Math.abs(altura - 36.4) > .1) +
    linea(x0 + an + 18, y, cx + 6, y, C.mu) + linea(x0 + an + 18, base, cx + 6, base, C.mu) +
    cota(x0, base + 30, x0 + an, base + 30, '200 mm', false, 0, 19, 'middle');
  // llama proporcional al calor
  if (av > 0) for (let i = 0; i < 9; i++) {
    const h = 14 + 24 * av + (i % 2) * 6, x = x0 + 24 + i * 32;
    g += `<path class="llama" d="M${x - 9},${base + 96} Q${x - 8},${base + 96 - h * .6} ${x},${base + 96 - h} Q${x + 8},${base + 96 - h * .6} ${x + 9},${base + 96} Z" fill="${i % 2 ? '#ff7a2f' : C.warn}"/>`;
  }
  g += txt(x0 + an / 2, base + 116, av > 0 ? 'calor añadido: ' + fmt(c.Q / 1000, 2) + ' kJ' : 'sin calentar todavía', 'text-anchor="middle" class="mu"');
  // lupa del liquido
  const lx = 580, ly = 115, R = 78, hl = liqmm * 170;
  g += linea(x0 + an - 30, base - 2, lx - R * .7, ly + R * .7, C.mu, 1, 'stroke-dasharray="3 4"') +
    `<clipPath id="lupa"><circle cx="${lx}" cy="${ly}" r="${R}"/></clipPath><g clip-path="url(#lupa)">` + rect(lx - R, ly - R, 2 * R, 2 * R, '#0d1524') +
    rect(lx - R, ly + 42 - hl, 2 * R, hl, C.ac) + rect(lx - R, ly + 42, 2 * R, 40, 'url(#r2p)') + '</g>' +
    `<circle cx="${lx}" cy="${ly}" r="${R}" fill="none" stroke="${C.ac2}" stroke-width="3"/>` +
    txt(lx, ly - R - 12, 'LUPA: capa de líquido', 'text-anchor="middle" class="mu"') +
    txt(lx, ly - 34, fmt(liqmm, 3) + ' mm', `text-anchor="middle" class="cota${Math.abs(liqmm - .4) > .005 ? ' cambio' : ''}"`);
  // masa liquido / vapor
  const x = c.x === null ? 1 : c.x, bx = 476, bw = 140;
  g += txt(bx, 232, 'MASA DE AGUA (' + fmt(s.m * 1000, 2) + ' g)', 'class="mu"') + rect(bx, 242, bw, 22, C.ac) + rect(bx + bw * (1 - x), 242, bw * x, 22, '#cfe0ff') +
    txt(bx, 282, 'líquido ' + fmt((1 - x) * 100, 1) + ' %', 'class="mu"') + txt(bx + bw, 298, 'vapor ' + fmt(x * 100, 1) + ' %', 'text-anchor="end" class="mu"');
  // manometro y termometro, escala fija
  const mx = 566, my = 390, ang = q => (135 + 270 * Math.min(1, q / 2500)) * Math.PI / 180;
  g += `<circle cx="${mx}" cy="${my}" r="56" fill="#0d1524" stroke="${C.ac2}" stroke-width="3"/>`;
  for (let q = 0; q <= 2500; q += 500) g += linea(mx + 45 * Math.cos(ang(q)), my + 45 * Math.sin(ang(q)), mx + 53 * Math.cos(ang(q)), my + 53 * Math.sin(ang(q)), C.mu, 2);
  g += flecha(mx, my, mx + 44 * Math.cos(ang(c.P / 1000)), my + 44 * Math.sin(ang(c.P / 1000)), C.bad, 3) +
    txt(mx, my + 34, fmt(c.P / 1000, 0), 'text-anchor="middle"') + txt(mx, my + 74, 'presión (kPa)', 'text-anchor="middle" class="mu"');
  const tx = 636, th = 130 * Math.min(1, c.T / 250);
  g += rect(tx - 7, 315, 14, 130, '#0d1524', `stroke="${C.ac2}" rx="7"`) + rect(tx - 4, 445 - th, 8, th, C.bad) + `<circle cx="${tx}" cy="452" r="13" fill="${C.bad}"/>` +
    txt(tx, 484, fmt(c.T, 1) + ' °C', 'text-anchor="middle"');
  $('s2').innerHTML = g;
  dibPv(s, n, c);
  const etapas = {1: '1→2 · el pistón sube (presión constante)', 2: '2→3 · pistón en los topes: queda líquido (volumen constante)', 3: '2→3 · pistón en los topes: vapor sobrecalentado'};
  $('etapa').textContent = av === 0 ? 'Estado 1 · equilibrio inicial' : etapas[c.etapa];
  tarjetas('r2', [['Temperatura ahora', fmt(c.T, 1) + ' °C'], ['Presión ahora', fmt(c.P / 1000, 1) + ' kPa'], ['Calidad ahora', c.x === null ? 'sobrecalentado' : fmt(c.x, 4)],
    ['a) P inicial', s.P1 / 1000, sim2b.P1 / 1000, 1, 'kPa'], ['b) Calidad inicial', s.x1, sim2b.x1, 4, ''], ['c) Calidad en topes', s.x2, sim2b.x2, 4, ''],
    ['d) P final', s.fin.P / 1e6, sim2b.fin.P / 1e6, 3, 'MPa'], ['e) Trabajo', s.W / 1000, sim2b.W / 1000, 4, 'kJ'], ['Calor total', s.fin.Q / 1000, sim2b.fin.Q / 1000, 2, 'kJ']]);
}
function dibPv(s, n, c) {
  const X = v => 70 + (v - .05) / .2 * 560, Y = P => 270 - P / 2.5e6 * 240;
  let g = '';
  for (let P = 0; P <= 2500; P += 500) g += linea(70, Y(P * 1000), 630, Y(P * 1000), '#1b2333') + txt(62, Y(P * 1000) + 4, P, 'text-anchor="end" class="mu"');
  for (let v = .05; v <= .251; v += .05) g += txt(X(v), 288, fmt(v), 'text-anchor="middle" class="mu"');
  const domo = TABLAS.sat.filter(q => q[3] >= .05 && q[3] <= .25).map(q => X(q[3]) + ',' + Y(q[1] * 1000));
  g += `<polyline points="${domo.join(' ')}" fill="none" stroke="${C.ac2}" stroke-width="2" stroke-dasharray="6 4"/>` +
    txt(X(.072), 34, 'vapor saturado (x = 1)', 'class="mu"') + txt(X(.058), 215, 'mezcla', 'class="mu"') + txt(X(.19), 110, 'sobrecalentado', 'class="mu"');
  const pts = a => a.map(q => X(q.v) + ',' + Y(q.P)).join(' ');
  g += rect(X(s.v1), Y(s.P1), X(s.v2) - X(s.v1), 270 - Y(s.P1), C.ok, 'opacity=".25"') +
    `<polyline points="${pts(s.pts)}" fill="none" stroke="${C.muro}" stroke-width="3"/><polyline points="${pts(s.pts.slice(0, n + 1))}" fill="none" stroke="${C.bad}" stroke-width="4"/>` +
    `<circle cx="${X(c.v)}" cy="${Y(c.P)}" r="7" fill="${C.bad}" stroke="#fff"/>` +
    txt(X(s.v1) - 6, Y(s.P1) - 8, '1', 'text-anchor="end"') + txt(X(s.v2) + 8, Y(s.P1) - 8, '2') + txt(X(s.v2) + 10, Y(s.fin.P), '3') +
    txt(X((s.v1 + s.v2) / 2), 262, 'W', 'text-anchor="middle" fill="#2fd47a"') + txt(16, 18, 'P (kPa)', 'class="mu"') + txt(630, 303, 'v (m³/kg)', 'text-anchor="end" class="mu"');
  $('f2').innerHTML = g;
}
function animar() {
  clearInterval(timer);
  const a = $('avance'); if (+a.value >= 1000) a.value = 0;
  timer = setInterval(() => { a.value = +a.value + 3; dib2(false); if (+a.value >= 1000) clearInterval(timer); }, 30);
}

/* ================= Ejercicio 3: figura 10.37 del Mott ================= */
let r3, modo = 'libro';
function dib3() {
  const [p, b] = vals('e3'), K0 = ej3({...b, modo: 'libro'});
  r3 = ej3({...p, modo, K: modo === 'predecir' ? p.K : 0});
  const r = r3, cm = q => p[q] !== b[q];
  const k = 270, y1 = 490, Y = z => y1 - z * k;       // z en metros desde el punto 1
  const px = 240, w1 = p.D1 * .8, w2 = p.D2 * .8, z2 = p.dz;
  const zi = -.075 - r.H / 2, zd = -.075 + r.H / 2;    // niveles de mercurio (volumen constante)
  const agua = '#24598f', hg = '#c9d2e3';
  let s = '';
  const tramo = (x, w, a, c, col) => rect(x - w / 2, Y(c), w, (c - a) * k, col) + linea(x - w / 2, Y(a), x - w / 2, Y(c), C.tx, 1.5) + linea(x + w / 2, Y(a), x + w / 2, Y(c), C.tx, 1.5);
  const zm = z2 * .48;
  s += tramo(px, w1, -.65, zm - .1, agua) + tramo(px, w2, zm + .1, z2 + .15, agua);
  // tomas y manometro
  const xi = 365, xd = 455, T = 16, zb = -.52;
  const u = `M${px + w1 / 2},${Y(0)} H${xi} V${Y(zb)} A${(xd - xi) / 2},${(xd - xi) / 2} 0 0 0 ${xd},${Y(zb)} V${Y(z2)} H${px + w2 / 2}`;
  s += path(u, 'none', C.tx, T + 3) + path(u, 'none', agua, T);
  s += path(`M${xi},${Y(zi)} V${Y(zb)} A${(xd - xi) / 2},${(xd - xi) / 2} 0 0 0 ${xd},${Y(zb)} V${Y(zd)}`, 'none', hg, T);
  // intercambiador con serpentin
  const R = 62, cy = Y(zm);
  s += `<circle cx="${px}" cy="${cy}" r="${R}" fill="#1c2942" stroke="${C.tx}" stroke-width="2"/>`;
  let sp = `M${px},${cy + R} V${cy + 36}`; for (let i = 0; i < 5; i++) sp += ` H${px + (i % 2 ? 36 : -36)} v-18`; sp += ` H${px} V${cy - R}`;
  s += path(sp, 'none', agua, 9, 'stroke-linejoin="round"') + path(sp, 'none', '#9fd0ff', 3, `class="flujo" data-v="${r.v1}"`);
  s += path(`M${px},${Y(-.65)} V${cy + R}`, 'none', '#9fd0ff', 3, `class="flujo" data-v="${r.v1}"`) + path(`M${px},${cy - R} V${Y(z2 + .15)}`, 'none', '#9fd0ff', 3, `class="flujo" data-v="${r.v2}"`);
  s += txt(px + R + 12, cy - 4, 'Intercambiador') + txt(px + R + 12, cy + 14, 'de calor');
  // puntos 1 y 2
  for (const [n, z] of [['1', 0], ['2', z2]]) s += `<path d="M${px},${Y(z) - 7} l7,7 l-7,7 l-7,-7z" fill="${C.warn}"/>` + txt(px - 14, Y(z) - 9, n, 'text-anchor="end" fill="#ffb020" style="font-size:18px"');
  // velocidades a escala
  s += flecha(30, Y(-.25), 30, Y(-.25) - r.v1 * 24, C.ok, 5) + txt(40, Y(-.25), 'v₁ = ' + fmt(r.v1) + ' m/s');
  s += flecha(30, Y(z2) + 40, 30, Y(z2) + 40 - r.v2 * 24, C.ok, 5) + txt(40, Y(z2) + 40, 'v₂ = ' + fmt(r.v2) + ' m/s');
  s += txt(px, Y(z2 + .15) - 8, '⌀ ' + fmt(p.D2, 0) + ' mm', `text-anchor="middle" class="cota${cm('D2') ? ' cambio' : ''}"`) +
    txt(px, Y(-.65) + 18, '⌀ ' + fmt(p.D1, 0) + ' mm', `text-anchor="middle" class="cota${cm('D1') ? ' cambio' : ''}"`) +
    txt(px - w1 / 2 - 8, Y(-.55), 'Agua 50 °C', 'text-anchor="end" class="mu"');
  // cotas del libro
  s += linea(132, Y(0), px - 14, Y(0), C.mu, 1) + linea(132, Y(z2), px - 14, Y(z2), C.mu, 1) + cota(140, Y(z2), 140, Y(0), fmt(z2 * 1000, 0) + ' mm', cm('dz'), -8, 5, 'end');
  s += linea(px + w1 / 2, Y(zi), xi - T, Y(zi), C.mu, 1, 'stroke-dasharray="4 3"') + cota(332, Y(0), 332, Y(zi), fmt(-zi * 1000, 0) + ' mm', Math.abs(-zi - .25) > .001, -7, 5, 'end');
  s += linea(xi + T / 2, Y(zi), 502, Y(zi), C.mu, 1, 'stroke-dasharray="4 3"') + linea(xd + T / 2, Y(zd), 502, Y(zd), C.mu, 1, 'stroke-dasharray="4 3"') +
    cota(488, Y(zd), 488, Y(zi), 'h = ' + fmt(r.H * 1000, 0) + ' mm', Math.abs(r.H - .35) > .001);
  s += txt(xd + 18, Y(zb) + 18, 'Mercurio');
  $('s3').innerHTML = s;
  // balance de energia entre 1 y 2 (escala fija)
  const e = [['p/γ', r.dp / 9.69, C.ac], ['z', 0, C.mu], ['v²/2g', r.hv1, C.ok]];
  const tot = r.dp / 9.69 + r.hv1, kk = Math.min(62, 470 / tot);
  const barra = (y, nom, partes) => { let x = 120, g = txt(108, y + 18, nom, 'text-anchor="end"'); for (const [v, col, et] of partes) { g += rect(x, y, v * kk, 26, col); if (v * kk > 46) g += txt(x + v * kk / 2, y + 18, et, 'text-anchor="middle" style="fill:#06080c;font-size:12px;font-weight:600"'); x += v * kk; } return g + txt(x + 8, y + 18, fmt(x > 120 ? (x - 120) / kk : 0) + ' m'); };
  // nivel de referencia: z1 = 0 y p2 = 0 (solo importan las diferencias)
  $('f3').innerHTML = txt(16, 22, 'ALTURAS DE ENERGÍA · referencia: z₁ = 0 y p₂ = 0', 'class="mu"') +
    barra(36, 'Punto 1', [[r.dp / 9.69, C.ac, 'presión'], [r.hv1, C.ok, 'veloc.']]) +
    barra(76, 'Punto 2', [[p.dz, '#8793aa', 'altura'], [r.hv2, C.ok, ''], [Math.max(0, r.hL), C.bad, 'PÉRDIDA hL']]) +
    txt(120, 128, 'Las dos barras miden lo mismo: energía en 1 = energía en 2 + pérdida', 'class="mu"');
  tarjetas('r3', [['Lectura del manómetro h', r.H * 1000, K0.H * 1000, 0, 'mm'], ['p₁ − p₂', r.dp, K0.dp, 2, 'kPa'], ['Velocidad v₁', r.v1, K0.v1, 3, 'm/s'],
    ['Velocidad v₂', r.v2, K0.v2, 3, 'm/s'], ['Pérdida h_L', r.hL, K0.hL, 3, 'm'], ['Coeficiente K', r.K, K0.K, 2, ''], ['Potencia perdida', r.pot * 1000, K0.pot * 1000, 0, 'W']]);
}
function fijarModo(m) {
  modo = m;
  document.querySelectorAll('.modos button').forEach(x => x.classList.toggle('act', x.dataset.m === m));
  $('c-h').classList.toggle('oculto', m !== 'libro'); $('c-K').classList.toggle('oculto', m !== 'predecir');
  $('ayuda3').textContent = m === 'libro' ? 'Como en el libro: lees h en el manómetro y calculas la pérdida y K.' : 'Al revés: el intercambiador tiene un K fijo; mueve el caudal y mira cómo responde el mercurio.';
  dib3();
}

/* ---------- animacion continua ---------- */
let antes = 0, fase = 0;
function cuadro(t) {
  const dt = Math.min(.05, (t - antes) / 1000); antes = t; fase += dt;
  document.querySelectorAll('.flujo').forEach(e => e.style.strokeDashoffset = -fase * 22 * +e.dataset.v);
  if ($('e2').classList.contains('act') && sim2) {
    const n = Math.round(+$('avance').value / 1000 * (sim2.pts.length - 1)), c = sim2.pts[n];
    const alto = c.v * sim2.m / sim2.A * 1000 * 4.6, v = .25 + Math.max(0, c.T - 100) / 90;
    const tri = q => Math.abs((q % 2 + 2) % 2 - 1);
    document.querySelectorAll('.mol').forEach(m => { const i = +m.dataset.i;
      const az = k => { const z = Math.sin(i * k) * 43758.5453; return z - Math.floor(z); };   // posicion pseudoaleatoria
      m.setAttribute('cx', 96 + 292 * tri(2 * az(12.9898) + fase * v * (.3 + az(3.1))));
      m.setAttribute('cy', 455 - 6 - (alto - 12) * tri(2 * az(78.233) + fase * v * (.8 + az(9.7)))); });
  }
  requestAnimationFrame(cuadro);
}

/* ---------- ver una tabla en grande ---------- */
document.querySelectorAll('figure img').forEach(im => im.onclick = () => {
  const capa = document.createElement('div'); capa.className = 'zoom';
  const grande = document.createElement('img'); grande.src = im.src; grande.alt = im.alt;
  capa.appendChild(grande); capa.onclick = () => capa.remove(); document.body.appendChild(capa);
});
addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelector('.zoom')?.remove(); });

/* ---------- navegacion ---------- */
function ir() {
  const id = document.getElementById(location.hash.slice(1))?.classList.contains('vista') ? location.hash.slice(1) : 'inicio';
  document.querySelectorAll('.vista').forEach(v => v.classList.toggle('act', v.id === id));
  document.querySelectorAll('aside a').forEach(a => a.classList.toggle('act', a.hash === '#' + id));
  scrollTo({top: 0, behavior: 'instant'});
}
addEventListener('hashchange', ir);
addEventListener('scroll', () => $('progreso').style.width = 100 * scrollY / Math.max(1, document.body.scrollHeight - innerHeight) + '%');

/* ---------- codigo: colores, datos del simulador y ejecución ---------- */
const escapar = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const colorear = t => escapar(t).replace(
  /("""[\s\S]*?"""|"[^"\n]*")|(#.*)|\b(def|return|for|in|if|else|from|import|raise|break|continue)\b|\b(\d+(?:\.\d+)?)\b/g,
  (m, s, com, k, n) => s ? `<span class="s">${s}</span>` : com ? `<span class="c">${com.replace(/\[[A-ZÓ]+\]/g, '<b>$&</b>')}</span>` : k ? `<span class="k">${k}</span>` : `<span class="n">${n}</span>`);
const originales = {};
document.querySelectorAll('pre.py code').forEach(c => { originales[c.closest('.vista').id] = c.textContent; c.innerHTML = colorear(c.textContent); });

// qué variable de Python corresponde a cada control del simulador
// al menos 2 decimales y hasta 6, para que el redondeo no cambie las respuestas
const d = x => x.toFixed(6).replace(/0{1,4}$/, '');
const DATOS = {
  e1: p => ({SG: d(p.sg), ANCHO: d(p.w), H: d(p.h), R: d(p.r), THETA_GRADOS: d(p.th)}),
  e2: p => ({M_PISTON: d(p.mp), GAP_MM: d(p.gap), T_FINAL: d(p.Tf)}),
  e3: p => ({MODO: modo === 'libro' ? '"resolver"' : '"experimentar"', Q_LS: d(p.Q), D1_MM: d(p.D1), D2_MM: d(p.D2), DZ: d(p.dz), H_MM: d(p.h), K_DATO: d(p.K)})
};
const codigoDe = id => $(id).querySelector('pre.py code');
const estado = (id, t) => $(id).querySelector('.estado').textContent = t;
function llevar(id) {
  const c = codigoDe(id); let t = c.textContent, n = 0;
  const [p] = vals(id);
  for (const [k, v] of Object.entries(DATOS[id](p)))
    t = t.replace(new RegExp(`^(${k} *= *)("[^"]*"|[-\\d.]+)`, 'm'), (m, ini, viejo) => { if (viejo !== v) n++; return ini + v; });
  c.innerHTML = colorear(t);
  $(id).querySelector('.salida').classList.add('oculto'); $(id).querySelector('.compara').innerHTML = '';
  estado(id, n ? `${n} dato(s) del simulador copiados al código. Pulsa Ejecutar.` : 'El código ya tiene los mismos datos del simulador.');
}

// valores que muestra el simulador, con los mismos nombres que usa el diccionario de Python
function delSimulador(id) {
  const [p] = vals(id);
  if (id === 'e1') { const r = ej1(p); return [['Longitud del arco (m)', 'arco', p.r * p.th * Math.PI / 180, 3], ['F horizontal (kN)', 'FH', r.FH, 1], ['F vertical (kN)', 'FV', r.FV, 1], ['Resultante (kN)', 'FR', r.FR, 1], ['Ángulo φ (°)', 'phi', r.phi, 1]]; }
  if (id === 'e2') { const r = ej2(p); return [['P inicial (kPa)', 'P1', r.P1 / 1000, 2], ['Calidad inicial', 'x1', r.x1, 4], ['Calidad en topes', 'x2', r.x2, 4], ['P final (MPa)', 'P3', r.fin.P / 1e6, 3], ['Trabajo (kJ)', 'W', r.W / 1000, 4], ['Calor (kJ)', 'Q', r.fin.Q / 1000, 2]]; }
  const r = ej3({...p, modo, K: p.K});
  return [['Lectura h (mm)', 'H', r.H * 1000, 0], ['p₁ − p₂ (kPa)', 'dp', r.dp, 2], ['v₁ (m/s)', 'v1', r.v1, 3], ['v₂ (m/s)', 'v2', r.v2, 3], ['Pérdida h_L (m)', 'hL', r.hL, 3], ['Coeficiente K', 'K', r.K, 2]];
}

let pyodide;
const CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
async function cargarPython() {
  if (!pyodide) pyodide = new Promise((ok, mal) => {
    const sc = document.createElement('script'); sc.src = CDN + 'pyodide.js';
    sc.onload = () => loadPyodide({indexURL: CDN}).then(ok, mal); sc.onerror = () => mal(new Error('sin conexión'));
    document.head.appendChild(sc);
  }).catch(e => { pyodide = null; throw e; });
  return pyodide;
}
async function ejecutar(id) {
  const boton = $(id).querySelector('.ejecutar'), salida = $(id).querySelector('.salida'), comp = $(id).querySelector('.compara');
  boton.disabled = true; salida.classList.remove('oculto'); comp.innerHTML = '';
  salida.textContent = pyodide ? 'Ejecutando…' : 'Cargando Python en el navegador (solo la primera vez, puede tardar unos segundos)…';
  let py;
  try { py = await cargarPython(); }
  catch (e) { salida.textContent = 'No se pudo cargar Python: se necesita internet la primera vez.\n' + e.message; boton.disabled = false; return; }
  const lineas = [], ns = py.toPy({__name__: '__main__'});
  py.setStdout({batched: t => lineas.push(t)});
  try {
    py.runPython(codigoDe(id).textContent, {globals: ns});
    salida.textContent = lineas.join('\n');
    const res = ns.get('resultados').toJs({dict_converter: Object.fromEntries});
    const filas = delSimulador(id).map(([n, k, v, d]) => {
      const igual = Math.abs(res[k] - v) <= .6 * 10 ** -d;
      return `<tr><td>${n}</td><td>${fmt(res[k], d)}</td><td>${fmt(v, d)}</td><td class="${igual ? 'si' : 'no'}">${igual ? '✓ coincide' : '≠ distinto'}</td></tr>`;
    });
    comp.innerHTML = `<table><tr><th>Respuesta</th><th>Código Python</th><th>Simulador</th><th></th></tr>${filas.join('')}</table>` +
      (filas.join('').includes('≠') ? '<p class="nota ojo">Si hay diferencias es porque el código y el simulador no tienen los mismos datos: pulsa “Llevar datos del simulador”.</p>' : '');
    estado(id, 'Código ejecutado.');
  } catch (e) { salida.textContent = [...lineas, e.message.trim().split('\n').slice(-3).join('\n')].join('\n'); estado(id, 'El código tiene un error: revisa el mensaje.'); }
  boton.disabled = false;
}
document.querySelectorAll('.ejecutar').forEach(b => b.onclick = () => ejecutar(b.closest('.vista').id));
document.querySelectorAll('.llevar').forEach(b => b.onclick = () => {
  const id = b.closest('.vista').id; llevar(id);
  if (b.closest('.panel-ctl')) $(id).querySelector('.codigo').scrollIntoView();
});
document.querySelectorAll('.original').forEach(b => b.onclick = () => {
  const id = b.closest('.vista').id; codigoDe(id).innerHTML = colorear(originales[id]);
  $(id).querySelector('.salida').classList.add('oculto'); $(id).querySelector('.compara').innerHTML = ''; estado(id, 'Código con los datos del libro.');
});

document.querySelectorAll('#e1 [data-p]').forEach(e => e.oninput = () => { if (['r', 'th', 'la'].includes(e.dataset.p)) enlazarArco(e.dataset.p); dib1(); });
document.querySelectorAll('#e2 [data-p]').forEach(e => e.oninput = () => { clearInterval(timer); dib2(); });
$('avance').oninput = () => { clearInterval(timer); dib2(false); };
$('play').onclick = animar;
document.querySelectorAll('#e3 [data-p]').forEach(e => e.oninput = dib3);
document.querySelectorAll('.modos button').forEach(x => x.onclick = () => fijarModo(x.dataset.m));
document.querySelectorAll('.restaurar').forEach(x => x.onclick = () => {
  clearInterval(timer);
  x.closest('.vista').querySelectorAll('input').forEach(e => e.value = e.defaultValue);
  enlazarArco('r'); dib1(); dib2(); dib3(); });
ir(); enlazarArco('r'); dib1(); dib2(); fijarModo('libro'); requestAnimationFrame(cuadro);
