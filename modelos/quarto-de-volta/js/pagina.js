import { parede } from "./pecas.js";

for (const el of document.querySelectorAll("[data-parede]")) {
  const d = el.dataset;
  parede(el, { peca: d.parede, cor: d.cor, arranjo: d.arranjo, colunas: +d.colunas, linhas: +d.linhas });
}

// menu: some ao descer, volta ao subir
const topo = document.querySelector(".topo");
let antes = 0;
addEventListener("scroll", () => {
  const y = scrollY;
  topo.classList.toggle("solido", y > innerHeight * .6);
  topo.classList.toggle("some", y > antes + 2 && y > innerHeight * .6);
  if (y < antes - 2 || y < 80) topo.classList.remove("some");
  antes = y;
}, { passive: true });

