import { PECAS, CORES, ARRANJOS } from "./pecas.js";

const LADO = .153; // 15 cm mais 3 mm de junta
const br = (n, casas = 1) => n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

export function medidas() {
  const $ = (id) => document.getElementById(id), L = $("largura"), A = $("altura"), planta = $("planta");
  let escolha = { peca: "mare", cor: "cobalto", arranjo: "roda" };

  // 4 por 4 azulejos bastam para repetir qualquer arrumação
  function estampa() {
    const { peca, cor, arranjo } = escolha, t = CORES[cor]; let s = "";
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++)
      s += `<g transform="translate(${c * 15.3} ${r * 15.3}) scale(.15) rotate(${ARRANJOS[arranjo].k(c, r) * 90} 50 50)"><rect width="100" height="100" fill="${t.f}"/>${PECAS[peca].camadas.map(([p, d]) => `<path fill="${t[p]}" d="${d}"/>`).join("")}</g>`;
    return s;
  }
  function conta() {
    const l = +L.value, a = +A.value, area = l * a, n = Math.ceil(Math.ceil(area / (LADO * LADO)) * 1.1), p = PECAS[escolha.peca];
    $("v-largura").textContent = `${br(l)} m`; $("v-altura").textContent = `${br(a)} m`;
    L.setAttribute("aria-valuetext", `${br(l)} metros`); A.setAttribute("aria-valuetext", `${br(a)} metros`);
    $("pecas").textContent = n.toLocaleString("pt-BR");
    $("nota").textContent = `${br(area, area < 1 ? 2 : 1)} m² com junta de 3 mm. R$ ${(n * p.preco).toLocaleString("pt-BR")} em peças ${p.nome}.`;
    const w = l * 100, h = a * 100, chao = 330;
    const r = planta.querySelector(".pano"); if (!r) return;
    r.setAttribute("width", w); r.setAttribute("height", h); r.setAttribute("y", chao - h);
    planta.querySelector("pattern").setAttribute("patternTransform", `translate(0 ${chao - h})`);
    planta.querySelector(".cota-l").setAttribute("d", `M0 ${chao + 22}H${w}M0 ${chao + 14}v16M${w} ${chao + 14}v16`);
    planta.querySelector(".cota-a").setAttribute("d", `M${w + 16} ${chao}V${chao - h}M${w + 8} ${chao}h16M${w + 8} ${chao - h}h16`);
  }
  function desenhar() {
    planta.innerHTML = `<svg viewBox="-4 14 640 350"><defs><pattern id="estampa" width="61.2" height="61.2" patternUnits="userSpaceOnUse"><rect width="61.2" height="61.2" fill="#c3ccd2"/>${estampa()}</pattern></defs>
      <rect class="sala" x="-4" y="14" width="640" height="316"/><rect class="pano" x="0" fill="url(#estampa)"/><path class="chao" d="M-4 330H636"/>
      <path class="cota cota-l"/><path class="cota cota-a"/>
      <g class="banco" transform="translate(44 0)"><path d="M0 262h46v8H0zM6 270h6l-5 60H1zM34 270h6l5 60h-6zM5 300h36v5H5z"/></g></svg>`;
    conta();
  }
  L.addEventListener("input", conta); A.addEventListener("input", conta);
  desenhar();
  return (nova) => { escolha = nova; desenhar(); };
}
