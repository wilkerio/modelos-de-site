import { PECAS, CORES, parede, gira } from "./pecas.js";

const TOM = { mare: ["cobalto", "roda"], semente: ["mata", "roda"], degrau: ["ipe", "catavento"], vela: ["urucum", "roda"], arco: ["piscina", "onda"] };
export function colecao(caixa, aoEscolher) {
  const paineis = Object.entries(PECAS).map(([id, p]) => {
    const [cor, arranjo] = TOM[id], el = document.createElement("article");
    el.className = "painel"; el.style.setProperty("--a", CORES[cor].a); el.style.setProperty("--f", CORES[cor].f);
    el.innerHTML = `<div class="painel-parede" aria-hidden="true"></div>
      <div class="placa"><h3><button type="button" aria-expanded="false">${p.nome}</button></h3>
      <div class="mais"><p>${p.fala}</p><p class="preco">R$ ${p.preco} a peça</p><a href="#montar">Testar na cozinha</a></div></div>`;
    const svg = parede(el.firstElementChild, { peca: id, cor, arranjo, colunas: 12, linhas: 8 });
    const abrir = () => {
      if (el.classList.contains("aberto")) return;
      for (const o of paineis) { const eu = o === el; o.classList.toggle("aberto", eu); o.querySelector("button").setAttribute("aria-expanded", eu); }
      if (document.documentElement.classList.contains("vivo")) gira(svg, (c, r) => (c + r) % 2);
    };
    el.addEventListener("click", abrir);
    if (matchMedia("(hover: hover)").matches) el.addEventListener("pointerenter", abrir);
    el.querySelector("button").addEventListener("focus", abrir);
    el.querySelector("a").addEventListener("click", () => aoEscolher(id, cor, arranjo));
    caixa.append(el); return el;
  });
  paineis[0].classList.add("aberto"); paineis[0].querySelector("button").setAttribute("aria-expanded", "true");
}
