// O fio de lâmpadas: corda com peso de verdade, presa em ganchos. Balança com a rolagem e com o mouse.
import { cores, estado, ouvir, quandoVisivel, vivo, limita } from "./estado.js";

const brilhos = {};
function brilho(cor) {
  if (brilhos[cor]) return brilhos[cor];
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, cor + "b0"); g.addColorStop(.14, cor + "50"); g.addColorStop(.38, cor + "16"); g.addColorStop(.7, cor + "05"); g.addColorStop(1, cor + "00");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return (brilhos[cor] = c);
}

export function criaFio(tela, { ganchos, passo = 46, folga = 1.12, sentido = 1, cabo = "#07151d", claro = false, progresso }) {
  const x = tela.getContext("2d"); let L = 0, A = 0, nos = [], presos = new Map(), seg = 14, dorme = 0, ultima = scrollY, mouse = null, luzes = [], livres = new Set();
  const op = { ganchos, passo, folga };
  function monta() {
    const d = Math.min(devicePixelRatio || 1, 1.5); L = tela.clientWidth; A = tela.clientHeight; if (!L) return;
    tela.width = L * d; tela.height = A * d; x.setTransform(d, 0, 0, d, 0, 0);
    nos = []; presos = new Map(); livres = new Set(); const g = op.ganchos(L, A); seg = Math.max(9, op.passo / 3);
    for (let i = 0; i < g.length - 1; i++) {
      if (!g[i + 1]) continue; if (!g[i]) { livres.add(nos.length - 1); continue; } // null na lista: o fio para e recomeça
      const [ax, ay] = g[i], [bx, by] = g[i + 1], n = Math.max(3, Math.round(Math.hypot(bx - ax, by - ay) * op.folga / seg));
      for (let k = i && g[i - 1] ? 1 : 0; k <= n; k++) { const f = k / n, px = ax + (bx - ax) * f, py = ay + (by - ay) * f + Math.sin(f * Math.PI) * 30; if (k === 0 || k === n) presos.set(nos.length, 1); nos.push([px, py, px, py]); }
    }
    luzes = []; for (let i = 2; i < nos.length - 1; i += 3) if (!presos.has(i)) luzes.push(i);
    for (let i = 0; i < 260; i++) anda(.016); for (const p of nos) { p[2] = p[0]; p[3] = p[1]; } dorme = 0;
  }
  function anda(dt) {
    const g = 1500 * dt * dt; let e = 0;
    nos.forEach((p, i) => { if (presos.has(i)) return; const vx = (p[0] - p[2]) * .985, vy = (p[1] - p[3]) * .985; e += vx * vx + vy * vy; p[2] = p[0]; p[3] = p[1]; p[0] += vx; p[1] += vy + g; });
    for (let r = 0; r < 14; r++) for (let i = 0; i < nos.length - 1; i++) {
      if (livres.has(i)) continue;
      const a = nos[i], b = nos[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, f = (l - seg) / l, pa = presos.has(i), pb = presos.has(i + 1);
      const wa = pa ? 0 : pb ? 1 : .5, wb = pb ? 0 : pa ? 1 : .5; a[0] += dx * f * wa; a[1] += dy * f * wa; b[0] -= dx * f * wb; b[1] -= dy * f * wb;
    }
    return e / nos.length;
  }
  function desenha(t) {
    if (!L) return; x.clearRect(0, 0, L, A);
    const c = cores[estado.cor], p = progresso ? progresso() : 1, esc = limita(op.passo / 46, .5, 1.1);
    x.strokeStyle = cabo; x.lineWidth = 2.6 * esc + .4; x.lineJoin = "round"; x.beginPath();
    nos.forEach((n, i) => i && !livres.has(i - 1) ? x.lineTo(n[0], n[1]) : x.moveTo(n[0], n[1])); x.stroke();
    luzes.forEach((i, k) => {
      const n = nos[i], f = (sentido > 0 ? n[0] : L - n[0]) / L, on = limita((p * 1.12 - f) * 14), cor = c.tons[k % c.tons.length];
      let r = 1; if (estado.ritmo === "respira") r = .86 + .14 * Math.sin(t * 1.5); if (estado.ritmo === "corre") r = .62 + .38 * Math.sin(t * 3.1 - f * 9); if (estado.ritmo === "alterna") r = .6 + .4 * Math.sin(t * 3.6 + (k % 3) * 2.1);
      const v = on * r, ang = limita((n[0] - n[2]) * .06, -.5, .5);
      x.save(); x.translate(n[0], n[1]); x.rotate(-ang); x.scale(esc, esc);
      x.fillStyle = cabo; x.fillRect(-4, 0, 8, 10);
      x.beginPath(); x.moveTo(-4, 10); x.bezierCurveTo(-5, 15, -9, 18, -9, 24); x.bezierCurveTo(-9, 36, 9, 36, 9, 24); x.bezierCurveTo(9, 18, 5, 15, 4, 10); x.closePath();
      x.fillStyle = claro ? "rgba(255,255,255,.55)" : "rgba(170,205,220,.28)"; x.fill();
      x.strokeStyle = claro ? "#0b2230" : "rgba(214,234,240,.4)"; x.lineWidth = claro ? 1.8 : 1.1; x.stroke();
      if (v > .01) { x.globalAlpha = v; x.fillStyle = claro && estado.cor !== "colorida" ? "#fff6df" : cor; x.fill(); x.fillStyle = "#fffdf4"; x.beginPath(); x.ellipse(0, 23, 3.6, 6, 0, 0, 7); x.fill();
        if (!claro) x.globalCompositeOperation = "lighter"; x.globalAlpha = v * (claro ? .55 : .9); x.drawImage(brilho(cor), -64, -40, 128, 128); }
      x.restore();
    });
  }
  let pAntes = -1;
  const roda = (t, dt) => {
    const s = scrollY - ultima; ultima = scrollY;
    if (Math.abs(s) > 1) { dorme = 0; nos.forEach((n, i) => { if (!presos.has(i)) n[3] += limita(s, -40, 40) * .035 * (1 + Math.sin(i * .7) * .5); }); }
    if (mouse) nos.forEach((n, i) => { const dx = n[0] - mouse.x, dy = n[1] + 18 - mouse.y, d = Math.hypot(dx, dy); if (d < 70 && !presos.has(i)) { n[0] += mouse.vx * .05 * (1 - d / 70); n[1] += mouse.vy * .03 * (1 - d / 70); dorme = 0; } });
    if (mouse) { mouse.vx *= .7; mouse.vy *= .7; }
    if (dorme < 40) dorme = anda(Math.min(dt, .02)) < .0006 ? dorme + 1 : 0;
    const p = progresso ? progresso() : 1;
    if (dorme < 40 || estado.ritmo !== "fixa" || Math.abs(p - pAntes) > .001) { pAntes = p; desenha(t); }
  };
  const vento = () => nos.forEach((n, i) => { if (!presos.has(i)) { n[2] -= 2.2 * Math.sin(i * .5 + 1); n[3] += 1.4 * Math.sin(i * .9); } });
  const refaz = () => { monta(); desenha(0); };
  new ResizeObserver(() => { if (tela.clientWidth !== L || tela.clientHeight !== A) refaz(); }).observe(tela); refaz();
  ouvir(() => { pAntes = -1; if (!vivo) desenha(0); });
  if (vivo) {
    quandoVisivel(tela, roda);
    addEventListener("pointermove", (e) => { const r = tela.getBoundingClientRect(); if (e.clientY < r.top - 40 || e.clientY > r.bottom + 40) { mouse = null; return; } mouse = { x: e.clientX - r.left, y: e.clientY - r.top, vx: limita(e.movementX, -30, 30), vy: limita(e.movementY, -30, 30) }; }, { passive: true });
  }
  return { refaz, vento, desenha, muda: (n) => { Object.assign(op, n); refaz(); if (vivo) vento(); dorme = 0; }, luzes: () => luzes.length };
}
