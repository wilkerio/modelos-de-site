// Texto em palhetas: cada letra é uma casa com quatro metades. O texto inteiro continua disponível para leitor de tela.
import { estala } from "./som.js";
const CALMO = matchMedia("(prefers-reduced-motion: reduce)").matches, MEIO = "ABDEHKMNORSTX0258";

export class Letreiro {
  constructor(el, { casas = 0, passo = 75 } = {}) {
    this.el = el; this.passo = passo; const txt = el.textContent.trim().replace(/\s+/g, " ").toUpperCase(); el.textContent = "";
    this.dito = document.createElement("span"); this.dito.className = "so-leitor"; this.dito.textContent = txt;
    this.caixa = document.createElement("span"); this.caixa.className = "palhetas"; this.caixa.setAttribute("aria-hidden", "true"); el.append(this.dito, this.caixa);
    this.casas = []; for (const c of txt.padEnd(casas || txt.length)) this.nova(c);
  }
  nova(c) { const s = document.createElement("span"); s.className = "pl"; s.textContent = c; s.dataset.c = c; s.classList.toggle("vazia", c === " "); this.caixa.append(s); this.casas.push({ s, c, vez: 0 }); }
  escreve(txt, { demora = 28, voltas = 2, tudo = false } = {}) {
    txt = txt.toUpperCase(); if (txt === this.txt && !tudo) return; this.txt = txt; this.dito.textContent = txt;
    const alvo = txt.padEnd(this.casas.length).slice(0, this.casas.length);
    this.casas.forEach((k, i) => {
      if (k.c === alvo[i] && !tudo) return; const de = k.c, vez = ++k.vez; k.c = alvo[i];
      if (CALMO) return this.fixa(k, alvo[i]);
      const fila = Array.from({ length: voltas }, () => MEIO[(Math.random() * MEIO.length) | 0]); fila.push(alvo[i]);
      let antes = k.s.dataset.c ?? de; const vira = () => {
        if (vez !== k.vez) return; if (!fila.length) return this.fixa(k, alvo[i]);
        const c = fila.shift(); this.gira(k.s, antes, c, () => { antes = c; vira(); });
      }; setTimeout(vira, i * demora);
    });
  }
  fixa(k, c) { k.s.textContent = c; k.s.dataset.c = c; k.s.classList.toggle("vazia", c === " "); }
  gira(s, a, b, fim) {
    s.classList.remove("vazia"); s.dataset.c = b; s.innerHTML = ""; const faz = (cl, c) => { const e = document.createElement("i"); e.className = cl; e.textContent = c; s.append(e); return e; };
    faz("cima", b); faz("baixo", a); const x = faz("cima cai", a), y = faz("baixo sobe", b), t = this.passo;
    x.animate(this.leve ? [{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }] : [{ transform: "rotateX(0)", filter: "brightness(1)" }, { transform: "rotateX(-90deg)", filter: "brightness(.35)" }], { duration: t / 2, fill: "forwards", easing: "ease-in" });
    const f = y.animate(this.leve ? [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }] : [{ transform: "rotateX(90deg)", filter: "brightness(1.5)" }, { transform: "rotateX(0)", filter: "brightness(1)" }], { duration: t / 2, delay: t / 2, fill: "both", easing: "ease-out" });
    f.onfinish = () => { estala(1); fim(); };
  }
}
