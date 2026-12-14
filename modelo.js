// Mismos modelos que los programas de Python (carpeta /python)
const G = 9.81;
const lerp = (a, b, t) => a + (b - a) * t;

function ej1({sg, w, h, r, th}) {
  const g = sg * G, t = th * Math.PI / 180;
  const xB = r * Math.sin(t), hA = h + r, hB = h + r * Math.cos(t);
  const s = hA - hB, hc = hB + s / 2, FH = g * s * w * hc, hp = hc + s * s / (12 * hc);
  const area = h * xB + (xB / 2) * Math.sqrt(r * r - xB * xB) + (r * r / 2) * Math.asin(xB / r);
  const FV = g * area * w;
  const xfv = (h * xB * xB / 2 + (r ** 3 - (r * r - xB * xB) ** 1.5) / 3) / area;
  return {g, xB, hA, hB, s, hc, hp, area, FH, FV, xfv, FR: Math.hypot(FH, FV),
    phi: Math.atan2(FV, FH) * 180 / Math.PI, beta: Math.atan2(FH, FV) * 180 / Math.PI};
}

// Tablas del curso (A-4, A-5, A-6) con interpolación lineal. P en Pa y u en J/kg hacia afuera.
const interp = (x, x1, y1, x2, y2) => y1 + (x - x1) * (y2 - y1) / (x2 - x1);
function fila(T, x) {                      // T: tabla, x: valor de la primera columna
  let i = 0; while (i < T.length - 2 && T[i + 1][0] < x) i++;
  return T[i].map((q, j) => interp(x, T[i][0], q, T[i + 1][0], T[i + 1][j]));
}
function satT(T) { const [, P, vf, vg, uf, ug] = fila(TABLAS.sat, T); return {T, P: P * 1000, vf, vg, uf: uf * 1000, ug: ug * 1000}; }
function satP(P) { const [, T, vf, vg, uf, ug] = fila(TABLAS.a5, P / 1000); return {T, P, vf, vg, uf: uf * 1000, ug: ug * 1000}; }
function sobrecal(v, T) {
  const pts = [];
  for (const [P, filas] of TABLAS.sh) {
    if (T <= filas[0][0]) continue;
    for (let i = 0; i < filas.length - 1; i++) {
      const [T1, v1, u1] = filas[i], [T2, v2, u2] = filas[i + 1];
      if (T >= T1 && T <= T2) { pts.push([P, interp(T, T1, v1, T2, v2), interp(T, T1, u1, T2, u2)]); break; }
    }
  }
  const s = satT(T); pts.push([s.P / 1000, s.vg, s.ug / 1000]);
  pts.sort((a, b) => a[0] - b[0]);
  let i = 0; while (i < pts.length - 2 && pts[i + 1][1] > v) i++;
  const [Pa, va, ua] = pts[i], [Pb, vb, ub] = pts[i + 1];
  return {P: interp(v, va, Pa, vb, Pb) * 1000, u: interp(v, va, ua, vb, ub) * 1000};
}

function ej2({mp, gap, Tf}) {
  const D = 0.2, A = Math.PI * D * D / 4, hl = 0.0004, hv = 0.036;
  const P1 = 100e3 + mp * G / A, s1 = satP(P1);
  const mf = A * hl / s1.vf, mg = A * hv / s1.vg, m = mf + mg, x1 = mg / m;
  const V1 = A * (hl + hv), V2 = V1 + A * gap / 1000, v1 = V1 / m, v2 = V2 / m;
  const x2 = (v2 - s1.vf) / (s1.vg - s1.vf), W = P1 * (V2 - V1);
  const u1 = s1.uf + x1 * (s1.ug - s1.uf);
  const pts = [];
  const add = (etapa, T, P, v, x, u, w) => pts.push({etapa, T, P, v, x, u, W: w, Q: m * (u - u1) + w});
  for (let i = 0; i <= 80; i++) {             // etapa 1: presion constante
    const v = lerp(v1, v2, i / 80), x = (v - s1.vf) / (s1.vg - s1.vf);
    add(1, s1.T, P1, v, x, s1.uf + x * (s1.ug - s1.uf), P1 * m * (v - v1));
  }
  const N = Math.ceil((Tf - s1.T) / 0.5);
  for (let j = 1; j <= N; j++) {            // etapas 2 y 3: volumen constante
    const T = s1.T + (Tf - s1.T) * j / N;
    const s = satT(T);
    if (v2 <= s.vg) {
      const x = (v2 - s.vf) / (s.vg - s.vf);
      add(2, T, s.P, v2, x, s.uf + x * (s.ug - s.uf), W);
    } else { const h = sobrecal(v2, T); add(3, T, h.P, v2, null, h.u, W); }
  }
  return {A, P1, T1: s1.T, s1, mf, mg, m, x1, u1, v1, v2, x2, W, pts, fin: pts[pts.length - 1]};
}

const GW = 9.69, SGHG = 13.54;            // agua a 50 °C (kN/m³) y mercurio
function ej3({modo, Q, D1, D2, dz, h, K}) {
  const q = Q / 1000, d1 = D1 / 1000, d2 = D2 / 1000, y1 = 0.25;
  const ghg = SGHG * G, a1 = Math.PI * d1 * d1 / 4, a2 = Math.PI * d2 * d2 / 4;
  const v1 = q / a1, v2 = q / a2, hv1 = v1 * v1 / (2 * G), hv2 = v2 * v2 / (2 * G);
  let H = h / 1000;
  if (modo === 'predecir') H = (K * hv1 - (hv1 - hv2)) / (ghg / GW - 1);
  const dp = ghg * H + GW * (dz - (H - y1)) - GW * y1;
  const hL = dp / GW - dz + hv1 - hv2;
  return {ghg, a1, a2, v1, v2, hv1, hv2, H, dp, hL, K: hL / hv1, pot: GW * q * hL};
}
if (typeof module !== 'undefined') module.exports = {ej1, ej2, ej3};
