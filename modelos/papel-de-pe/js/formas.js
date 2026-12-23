// Tesoura: cada recorte é uma lista de comandos de caminho. A mesma lista vira peça 3D, desenho plano e molde.
// Medidas em unidades de 5 cm: a página do cartão tem 4,2 por 3 (21 x 15 cm). O y cresce para cima.
const n = (v) => Math.round(v * 1000) / 1000;

export function sorteio(semente) {
  let s = semente;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
export const poli = (...p) => [["M", ...p[0]], ...p.slice(1).map((q) => ["L", ...q]), ["Z"]];
export const ret = (x, y, w, h) => poli([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
export function elip(cx, cy, rx, ry = rx) {
  const k = 0.5523;
  return [["M", cx + rx, cy], ["C", cx + rx, cy + ry * k, cx + rx * k, cy + ry, cx, cy + ry], ["C", cx - rx * k, cy + ry, cx - rx, cy + ry * k, cx - rx, cy],
    ["C", cx - rx, cy - ry * k, cx - rx * k, cy - ry, cx, cy - ry], ["C", cx + rx * k, cy - ry, cx + rx, cy - ry * k, cx + rx, cy], ["Z"]];
}
export function folha(cx, cy, comp, larg, ang) {
  const c = Math.cos(ang) * comp / 2, s = Math.sin(ang) * comp / 2, px = -Math.sin(ang) * larg, py = Math.cos(ang) * larg;
  return [["M", cx - c, cy - s], ["Q", cx + px, cy + py, cx + c, cy + s], ["Q", cx - px, cy - py, cx - c, cy - s], ["Z"]];
}
// contorno de copa ou nuvem, com gomos
export function nuvem(cx, cy, rx, ry, gomos, salto = 0.24, semente = 7) {
  const r = sorteio(semente), a = [];
  for (let i = 0; i < gomos; i++) { const t = (i + (r() - 0.5) * 0.35) / gomos * Math.PI * 2; a.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, t]); }
  const o = [["M", a[0][0], a[0][1]]];
  for (let i = 0; i < gomos; i++) {
    const p = a[i], q = a[(i + 1) % gomos], dx = q[0] - p[0], dy = q[1] - p[1], nx = dy * salto * 2.6, ny = -dx * salto * 2.6;
    o.push(["C", p[0] + nx, p[1] + ny, q[0] + nx, q[1] + ny, q[0], q[1]]);
  }
  o.push(["Z"]); return o;
}
// linha macia que passa pelos pontos e fecha no chão
export function morro(pontos, chao = 0) {
  const p = pontos, o = [["M", p[0][0], chao], ["L", ...p[0]]];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    o.push(["C", b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]]);
  }
  o.push(["L", p.at(-1)[0], chao], ["Z"]); return o;
}
// onda com crista enrolada para um lado
export function onda(x0, x1, y, alt, qtd, chao = 0) {
  const w = (x1 - x0) / qtd, o = [["M", x0, chao], ["L", x0, y]];
  for (let i = 0; i < qtd; i++) { const x = x0 + i * w; o.push(["C", x + w * 0.42, y - alt * 0.15, x + w * 0.62, y + alt * 0.45, x + w * 0.5, y + alt], ["C", x + w * 0.86, y + alt * 0.95, x + w, y + alt * 0.5, x + w, y]); }
  o.push(["L", x1, chao], ["Z"]); return o;
}
export function capim(x0, x1, y, alt, qtd, semente = 3) {
  const r = sorteio(semente), w = (x1 - x0) / qtd, o = [["M", x0, 0], ["L", x0, y]];
  for (let i = 0; i < qtd; i++) {
    const x = x0 + i * w, h = alt * (0.5 + r() * 0.5), t = (r() - 0.5) * w * 1.7;
    o.push(["Q", x + w * 0.22, y + h * 0.5, x + w / 2 + t, y + h], ["Q", x + w * 0.8, y + h * 0.4, x + w, y]);
  }
  o.push(["L", x1, 0], ["Z"]); return o;
}
export const arco = (x, y, w, h) => [["M", x, y], ["L", x + w, y], ["L", x + w, y + h - w / 2], ["C", x + w, y + h + w * 0.17, x, y + h + w * 0.17, x, y + h - w / 2], ["Z"]];
export function estrela(cx, cy, fora, dentro, pontas, giro = 0) {
  const p = [];
  for (let i = 0; i < pontas * 2; i++) { const t = giro + i / (pontas * 2) * Math.PI * 2, r = i % 2 ? dentro : fora; p.push([cx + Math.sin(t) * r, cy + Math.cos(t) * r]); }
  return poli(...p);
}
// fogo de artifício: folhas em roda
export function roda(cx, cy, r0, r1, larg, qtd, giro = 0) {
  return Array.from({ length: qtd }, (_, i) => { const t = giro + i / qtd * Math.PI * 2, m = (r0 + r1) / 2; return folha(cx + Math.cos(t) * m, cy + Math.sin(t) * m, r1 - r0, larg, t); });
}
export function varal(x0, y0, x1, y1, queda, qtd, tam) {
  const pt = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - queda * 4 * t * (1 - t)];
  const e = 0.018, cima = [], baixo = [];
  for (let i = 0; i <= 16; i++) { const [x, y] = pt(i / 16); cima.push([x, y + e]); baixo.unshift([x, y - e]); }
  const fio = poli(...cima, ...baixo), bandeiras = [];
  for (let i = 0; i < qtd; i++) { const [x, y] = pt((i + 0.5) / qtd), l = tam * 0.42; bandeiras.push(poli([x - l, y], [x - l, y - tam], [x, y - tam * 0.68], [x + l, y - tam], [x + l, y])); }
  return { fio, bandeiras };
}
// furos em forma de folha, espalhados dentro de uma copa sem encostar um no outro
export function rendado(cx, cy, rx, ry, qtd, comp, semente = 11) {
  const r = sorteio(semente), o = [], pts = [];
  for (let i = 0; i < qtd * 40 && pts.length < qtd; i++) {
    const t = r() * Math.PI * 2, m = Math.sqrt(r()) * 0.86, x = cx + Math.cos(t) * rx * m, y = cy + Math.sin(t) * ry * m;
    if (pts.some((p) => Math.hypot(p[0] - x, p[1] - y) < comp * 1.12)) continue;
    pts.push([x, y]); o.push(folha(x, y, comp, comp * 0.42, Math.atan2(y - cy, x - cx) + (r() - 0.5) * 0.9));
  }
  return o;
}
export const caminho = (cmds) => cmds.map((c) => c[0] + c.slice(1).map((v, i) => (i % 2 ? n(-v) : n(v))).join(" ")).join("");
export function limites(cmds) {
  let a = [1e9, 1e9, -1e9, -1e9];
  for (const c of cmds) for (let i = 1; i < c.length; i += 2) { a = [Math.min(a[0], c[i]), Math.min(a[1], c[i + 1]), Math.max(a[2], c[i]), Math.max(a[3], c[i + 1])]; }
  return a;
}
