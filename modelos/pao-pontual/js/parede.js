// A parede de palhetas. Cada casa tem um tambor: para trocar de cor, a metade de cima cai e mostra a próxima.
import { CORES, FUNDO } from "./cores.js";
import { estala } from "./som.js";

const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:ÃÊÇÁ·";
export const LETRA = CORES.length; // a partir daqui, a palheta traz letra apagada em vez de cor
export const letra = (c) => { const i = LETRAS.indexOf(c); return i < 0 ? 0 : LETRA + i; };

export class Parede {
  constructor(tela, { calmo = false, passo = 85 } = {}) {
    this.tela = tela; this.g = tela.getContext("2d", { alpha: false }); this.calmo = calmo; this.passo = passo; this.vivas = new Set(); this.visto = false; this.quadro = 0;
    new IntersectionObserver((e) => { this.visto = e[e.length - 1].isIntersecting; if (this.visto) this.anda(); }, { rootMargin: "10%" }).observe(tela);
  }
  mede(cols, larg, alt) {
    const dens = Math.min(devicePixelRatio || 1, 1.5), cw = larg / cols, ch = cw * 1.3, lins = Math.ceil(alt / ch);
    this.cw = cw; this.ch = ch; this.dens = dens;
    this.tela.width = Math.round(larg * dens); this.tela.height = Math.round(alt * dens);
    if (cols !== this.cols || lins !== this.lins) { this.cols = cols; this.lins = lins; const n = cols * lins; this.agora = new Uint8Array(n); this.fim = new Uint8Array(n); this.prox = new Uint8Array(n); this.t0 = new Float64Array(n); this.falta = new Uint8Array(n); this.vivas.clear(); }
    this.molde(); this.g.fillStyle = FUNDO; this.g.fillRect(0, 0, this.tela.width, this.tela.height);
    for (let n = 0; n < this.agora.length; n++) this.casa(n, 1);
  }
  // desenha uma vez cada palheta possível, depois só copia
  molde() {
    const w = (this.w = Math.ceil(this.cw * this.dens)), h = (this.h = Math.ceil(this.ch * this.dens)), m = (this.moldes = document.createElement("canvas")), tot = LETRA + LETRAS.length;
    m.width = w * tot; m.height = h; const g = m.getContext("2d"), vao = Math.max(1, Math.round(w * 0.055)), meio = Math.round(h / 2), rac = Math.max(1, Math.round(h * 0.035));
    for (let k = 0; k < tot; k++) {
      const x = k * w; g.fillStyle = FUNDO; g.fillRect(x, 0, w, h);
      g.fillStyle = k < LETRA ? CORES[k] : CORES[0]; g.beginPath(); g.roundRect ? g.roundRect(x + vao, vao, w - vao * 2, h - vao * 2, w * 0.09) : g.rect(x + vao, vao, w - vao * 2, h - vao * 2); g.fill();
      if (k >= LETRA) { g.fillStyle = "#5a5650"; g.font = `600 ${h * 0.64}px Overpass, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(LETRAS[k - LETRA], x + w / 2, h * 0.735); }
      g.fillStyle = "rgba(0,0,0,.13)"; g.fillRect(x + vao, meio, w - vao * 2, h - meio - vao);
      g.fillStyle = "rgba(255,255,255,.1)"; g.fillRect(x + vao, vao, w - vao * 2, 1);
      g.fillStyle = FUNDO; g.fillRect(x, meio - (rac >> 1), w, rac); g.fillRect(x, meio - rac * 1.5, vao * 1.9, rac * 3); g.fillRect(x + w - vao * 1.9, meio - rac * 1.5, vao * 1.9, rac * 3);
    }
  }
  casa(n, p) {
    const { g, w, h, moldes: m } = this, i = n % this.cols, j = (n / this.cols) | 0, X = Math.round(i * this.cw * this.dens), Y = Math.round(j * this.ch * this.dens), a = this.agora[n] * w;
    const L = Math.round((i + 1) * this.cw * this.dens) - X, A = Math.round((j + 1) * this.ch * this.dens) - Y, meio = h / 2, M = A / 2;
    if (p >= 1) { g.drawImage(m, a, 0, w, h, X, Y, L, A); return; }
    const b = this.prox[n] * w; g.drawImage(m, b, 0, w, meio, X, Y, L, M); g.drawImage(m, a, meio, w, meio, X, Y + M, L, M);
    const c = Math.cos(p * Math.PI), f = Math.abs(c) * M;
    if (c > 0) { g.drawImage(m, a, 0, w, meio, X, Y + M - f, L, f); g.fillStyle = `rgba(0,0,0,${(1 - c) * 0.6})`; g.fillRect(X, Y + M - f, L, f); }
    else { g.drawImage(m, b, meio, w, meio, X, Y + M, L, f); g.fillStyle = `rgba(255,255,255,${(1 + c) * 0.25})`; g.fillRect(X, Y + M, L, f); }
  }
  // novo desenho: atraso(i, j) em ms faz a troca correr pela parede
  mostra(alvo, atraso, voltas = 1) {
    const agora = performance.now();
    for (let n = 0; n < alvo.length; n++) {
      if (alvo[n] === this.fim[n]) continue; this.fim[n] = alvo[n];
      if (this.calmo) { this.agora[n] = alvo[n]; this.casa(n, 1); continue; }
      if (this.vivas.has(n)) { if (!this.falta[n]) this.falta[n] = 1; continue; }
      this.falta[n] = voltas > 1 ? 1 + ((Math.random() * voltas) | 0) : 1; this.sorteia(n); this.t0[n] = agora + (atraso ? atraso(n % this.cols, (n / this.cols) | 0) : Math.random() * 70); this.vivas.add(n);
    }
    this.anda();
  }
  sorteia(n) { this.falta[n]--; this.prox[n] = this.falta[n] > 0 ? 3 + ((Math.random() * 7) | 0) : this.fim[n]; }
  anda() {
    if (this.quadro || !this.vivas.size || !this.visto) return;
    this.quadro = requestAnimationFrame((t) => {
      this.quadro = 0; let viradas = 0;
      for (const n of this.vivas) {
        let p = (t - this.t0[n]) / this.passo; if (p < 0) continue;
        if (p >= 1) {
          this.agora[n] = this.prox[n]; viradas++;
          if (this.agora[n] === this.fim[n]) { this.vivas.delete(n); this.casa(n, 1); continue; }
          this.sorteia(n); this.t0[n] = t; p = 0;
        }
        this.casa(n, p);
      }
      if (viradas) estala(viradas); this.anda();
    });
  }
}
