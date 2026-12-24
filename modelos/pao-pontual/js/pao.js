// Os pães: volumes calculados em código. Cada palheta da parede lê um ponto do volume e escolhe a cor mais próxima.
import { CORES } from "./cores.js";

const { sin, cos, abs, max, min, sqrt, atan2, PI, floor } = Math;
const prende = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const suave = (a, b, v) => { const t = prende((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mistura = (a, b, t) => a + (b - a) * t;
const junta = (a, b, k) => { const h = prende(0.5 + (0.5 * (b - a)) / k); return mistura(b, a, h) - k * h * (1 - h); };
const ruido = (x, y, z) => sin(x * 3.1 + sin(z * 2.3) * 1.4) * sin(y * 3.7 + 1.3) * sin(z * 3.3 + sin(x * 1.9));
const elipse = (x, y, z, a, b, c) => { const k = sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2); return (k - 1) * min(a, b, c); };

const MIOLO = [1, 0.86, 0.6], CASCA = [0.86, 0.47, 0.13], ESCURA = [0.5, 0.22, 0.06], FARINHA = [1, 0.97, 0.9], CRUA = [0.95, 0.87, 0.7], MILHO = [0.95, 0.66, 0.16];
const mix3 = (a, b, t) => [mistura(a[0], b[0], t), mistura(a[1], b[1], t), mistura(a[2], b[2], t)];

// corte de lâmina do filão: um traço comprido, levemente torto
const cortes = {
  frances: (x, y, z) => (y > 0 ? suave(0.2, 0.06, abs(z - 0.05 + 0.1 * x)) * suave(1.02, 0.7, abs(x)) : 0),
  baguete: (x, y, z) => { if (y < 0) return 0; const u = (x + z * 1.5) / 0.66 + 0.5, f = u - floor(u) - 0.5; return suave(0.25, 0.1, abs(f)) * suave(0.3, 0.16, abs(z)) * suave(1.75, 1.5, abs(x)); },
  filao: (x, y, z) => {
    if (y < -0.05) return 0;
    const longo = suave(0.17, 0.05, abs(z - 0.16 + 0.16 * x * x)) * suave(1.2, 0.95, abs(x));
    const f = (x + 0.9) / 0.42, g = f - floor(f) - 0.5;
    const folha = z < 0 ? suave(0.17, 0.08, abs(g + (z + 0.36) * 0.9)) * suave(0.26, 0.14, abs(z + 0.4)) * suave(1, 0.75, abs(x)) : 0;
    return max(longo, folha * 0.8);
  },
};

export const FORMAS = {
  frances: {
    dist: (x, y, z) => elipse(x, y, z, 1.2, 0.62, 0.68) + 0.11 * cortes.frances(x, y, z),
    cor: (x, y, z) => mix3(mix3(CASCA, ESCURA, prende(0.25 + ruido(x, y, z) * 0.5 + (y < -0.2 ? 0.4 : 0))), MIOLO, cortes.frances(x, y, z)),
    zoom: 1.12,
  },
  baguete: {
    dist: (x, y, z) => elipse(x, y, z, 1.95, 0.4, 0.42) + 0.06 * cortes.baguete(x, y, z),
    cor: (x, y, z) => mix3(mix3(CASCA, ESCURA, prende(0.3 + ruido(x, y, z) * 0.5)), MIOLO, cortes.baguete(x, y, z)),
    zoom: 0.8, inclina: 0.42,
  },
  filao: {
    dist: (x, y, z) => max(elipse(x, y, z, 1.42, 0.78, 0.86) + 0.1 * cortes.filao(x, y, z), -0.52 - y),
    cor: (x, y, z) => {
      const base = mix3(CASCA, ESCURA, prende(0.35 + ruido(x, y, z) * 0.6)), anel = y > -0.2 ? suave(0.25, 0.7, sin(x * 9.5)) * 0.75 : 0;
      return mix3(mix3(base, FARINHA, anel), MIOLO, cortes.filao(x, y, z));
    },
    zoom: 0.98,
  },
  broa: {
    dist: (x, y, z) => max(elipse(x, y, z, 1.12, 0.74, 1.12), -0.42 - y) + 0.03 * ruido(x * 1.6, y, z * 1.6),
    cor: (x, y, z) => { const r = abs(sin(x * 4.2 + sin(z * 3.1)) * sin(z * 4.4 + sin(x * 2.7))); return y > -0.05 && r > 0.2 ? mix3(MILHO, FARINHA, 0.85) : mix3(MILHO, ESCURA, y > 0 ? 0.35 : 0.1); },
    zoom: 1.08,
  },
  croissant: {
    dist: (x, y, z) => {
      const zz = z + 0.62, a = atan2(x, zz), r = 0.5 * max(0.1, cos(a * 0.74)) * (0.9 + 0.13 * abs(sin(a * 4.2 + 1.57)));
      if (abs(a) > 1.95) return max(0.3, sqrt(x * x + zz * zz + y * y) - 1);
      const q = sqrt(x * x + zz * zz) - 0.98; return (sqrt(q * q + y * y) - r) * 0.8;
    },
    cor: (x, y, z) => { const a = atan2(x, z + 0.62), v = abs(sin(a * 4.2 + 1.57)); return mix3(ESCURA, mix3(CASCA, [1, 0.72, 0.3], 0.6), suave(0.05, 0.75, v)); },
    zoom: 1.02, inclina: 0.85,
  },
  queijo: {
    dist: (x, y, z) => min(elipse(x + 0.72, y + 0.12, z - 0.2, 0.66, 0.58, 0.66), elipse(x - 0.66, y + 0.12, z - 0.3, 0.62, 0.55, 0.62), elipse(x - 0.02, y + 0.02, z + 0.62, 0.7, 0.62, 0.7)) + 0.03 * ruido(x * 2.2, y * 2, z * 2.2),
    cor: (x, y, z) => mix3([1, 0.8, 0.4], [0.86, 0.45, 0.12], suave(0.1, 0.6, ruido(x * 1.9, y * 1.7, z * 1.9) + (y > 0.2 ? 0.25 : 0))),
    zoom: 1.02,
  },
  focaccia: {
    dist: (x, y, z) => {
      const qx = abs(x) - 1.08, qy = abs(y) - 0.12, qz = abs(z) - 0.74, fora = sqrt(max(qx, 0) ** 2 + max(qy, 0) ** 2 + max(qz, 0) ** 2) + min(max(qx, qy, qz), 0) - 0.16;
      return fora + (y > 0 ? 0.05 * sin(x * 7) * sin(z * 7) - 0.1 * tomate(x, z) : 0);
    },
    cor: (x, y, z) => {
      if (y < 0.1) return CASCA; if (tomate(x, z) > 0.25) return [0.92, 0.2, 0.08];
      if (sin(x * 13 + z * 5) * sin(z * 12 - x * 4) > 0.72) return [0.25, 0.42, 0.14];
      return mix3([1, 0.76, 0.32], CASCA, suave(-0.2, 0.9, sin(x * 7) * sin(z * 7)));
    },
    zoom: 0.92, inclina: 0.66, temperos: true,
  },
  aviao: {
    dist: (x, y, z) => {
      let d = elipse(x, y, z, 1.75, 0.34, 0.34) + 0.05 * cortes.baguete(x, y, z);
      const v = abs(z); d = junta(d, elipse(x - 0.1 + v * 0.42, y + 0.02, v - 0.72, 0.34, 0.1, 0.86), 0.12);
      d = junta(d, elipse(x + 1.38 + v * 0.4, y - 0.06, v - 0.24, 0.2, 0.08, 0.36), 0.08);
      return junta(d, elipse(x + 1.44 + y * 0.35, y - 0.4, z, 0.22, 0.4, 0.09), 0.08) * 0.8;
    },
    cor: (x, y, z) => (abs(z) < 0.33 ? mix3(mix3(CASCA, ESCURA, prende(0.2 + ruido(x, y, z) * 0.5)), MIOLO, cortes.baguete(x, y, z)) : mix3(CASCA, [1, 0.72, 0.3], 0.55)),
    zoom: 0.84,
  },
};
function tomate(x, z) {
  const px = x / 0.56, pz = z / 0.6 + (floor(px + 0.5) & 1 ? 0.5 : 0), a = px - floor(px + 0.5), b = pz - floor(pz + 0.5);
  return abs(x) < 1.05 && abs(z) < 0.72 ? suave(0.3, 0.1, sqrt(a * a + b * b)) : 0;
}

// A massa do preparo: t vai de 0 (farinha) a 4 (pão pronto), e tudo no meio é passagem.
export function massa(t) {
  const monte = suave(0.75, 0.25, t), cresce = suave(0.9, 2.1, t), forma = suave(2.1, 2.8, t), assa = suave(3.05, 3.85, t);
  const a = mistura(mistura(0.72, 1.02, cresce), 1.42, forma), b = mistura(mistura(0.56, 0.74, cresce), mistura(0.62, 0.78, assa), forma), c = mistura(mistura(0.72, 1.02, cresce), 0.86, forma);
  const talho = suave(2.75, 3.05, t);
  return {
    zoom: 0.98, inclina: 0.5,
    dist: (x, y, z) => {
      const corpo = max(elipse(x, y, z, a, b, c) + 0.1 * talho * cortes.filao(x, y, z), -0.5 - y);
      if (monte <= 0) return corpo;
      const r = sqrt(x * x + z * z), cone = max((y - 0.72 + r * 0.92 + 0.06 * ruido(x * 2, y, z * 2)) * 0.62, -0.5 - y);
      return mistura(corpo, cone, monte);
    },
    cor: (x, y, z) => {
      const crua = mix3(CRUA, FARINHA, max(monte, talho && y > -0.2 ? suave(0.25, 0.7, sin(x * 9.5)) * 0.8 * forma : 0));
      if (!assa) return mix3(crua, [0.72, 0.6, 0.42], talho * cortes.filao(x, y, z) * 0.8);
      return mix3(crua, FORMAS.filao.cor(x, y, z), assa);
    },
  };
}

const ALVO = CORES.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));
const PINTA = [...Array(13).keys()].map((i) => i + 1), TODAS = [...PINTA, 14, 15]; // vermelho e verde são só da focaccia
const longe = (r, g, b, k) => { const c = ALVO[k]; return (r - c[0]) ** 2 * 1.1 + (g - c[1]) ** 2 * 1.6 + (b - c[2]) ** 2 * 0.8; };

// Pinta a forma dentro de `alvo` (uma cor por palheta). Devolve quem é fundo como 0.
export function pinta(alvo, cols, lins, forma, { giro = 0, cx, cy, raio, razao = 1.3, inclina, tomba = 0, dentro }) {
  const inc = inclina ?? forma.inclina ?? 0.55, esc = raio * (forma.zoom || 1), cg = cos(giro), sg = sin(giro), ci = cos(inc), si = sin(inc), ct = cos(tomba), st = sin(tomba);
  // do olho para o pão: desfaz o tombo, a inclinação e o giro
  const vira = (x, y, z) => { const x1 = ct * x + st * y, y1 = -st * x + ct * y, y2 = ci * y1 + si * z, z2 = -si * y1 + ci * z; return [cg * x1 - sg * z2, y2, sg * x1 + cg * z2]; };
  const d = vira(0, 0, -1), luz = vira(-0.5, 0.68, 0.54), e = 0.03, D = forma.dist;
  for (let j = 0; j < lins; j++) for (let i = 0; i < cols; i++) {
    const n = j * cols + i, vx = (i + 0.5 - cx) / esc, vy = ((cy - j - 0.5) * razao) / esc;
    if (vx * vx + vy * vy > 4.4) continue;
    let [x, y, z] = vira(vx, vy, 2.3), t = 0, h = 9;
    for (let k = 0; k < 34 && t < 4.6; k++) { h = D(x, y, z); if (h < 0.012) break; h *= 0.9; x += d[0] * h; y += d[1] * h; z += d[2] * h; t += h; }
    if (h >= 0.03) continue;
    const c = D(x, y, z); let nx = D(x + e, y, z) - c, ny = D(x, y + e, z) - c, nz = D(x, y, z + e) - c; const m = sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m;
    const claro = nx * luz[0] + ny * luz[1] + nz * luz[2], borda = 1 + (nx * d[0] + ny * d[1] + nz * d[2]);
    const l = 0.34 + 0.82 * max(0, claro * 0.85 + 0.15) - 0.22 * borda * borda, brilho = max(0, claro) ** 14 * 0.16;
    const p = forma.cor(x, y, z), r = p[0] * l + brilho, g = p[1] * l + brilho, b = p[2] * l * 0.96 + brilho * 0.8;
    let melhor = 1, dm = 9; for (const k of forma.temperos ? TODAS : PINTA) { const q = longe(r, g, b, k); if (q < dm) { dm = q; melhor = k; } }
    // a palheta só vira se a cor nova for claramente melhor que a de agora
    const agora = dentro ? dentro[n] : 0; if (agora >= 1 && agora <= 15 && longe(r, g, b, agora) < dm + 0.012) melhor = agora;
    alvo[n] = melhor;
  }
}
