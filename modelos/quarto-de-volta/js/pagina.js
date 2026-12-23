import { parede, gira } from "./pecas.js";
import { colecao } from "./colecao.js";
import { cozinha } from "./cozinha.js";
import { forno } from "./forno.js";
import { medidas } from "./medidas.js";

for (const el of document.querySelectorAll("[data-parede]")) {
  const d = el.dataset;
  parede(el, { peca: d.parede, cor: d.cor, arranjo: d.arranjo, colunas: +d.colunas, linhas: +d.linhas });
}

// menu: some ao descer, volta ao subir
const topo = document.querySelector(".topo");
let antes = 0;
addEventListener("scroll", () => {
  const y = scrollY;
  topo.classList.toggle("solido", y > 60);
  topo.classList.toggle("some", (y > antes + 2 || (y >= antes - 2 && topo.classList.contains("some"))) && y > 60);
  antes = y;
}, { passive: true });

if (document.documentElement.classList.contains("vivo")) {
  import("./parede.js").then((m) => m.ligar()).catch((e) => { console.warn("Sem 3D:", e.message); document.documentElement.classList.remove("vivo"); });
}

forno();
// o que a pessoa escolhe na cozinha também veste a parede da conta
const vestirConta = medidas();
const vestirCozinha = cozinha({ aoMudar: vestirConta });
colecao(document.getElementById("paineis"), vestirCozinha);

// a parede do fim dá um quarto de volta cada vez que entra na tela
const fim = document.querySelector(".fim-parede");
if (document.documentElement.classList.contains("vivo")) new IntersectionObserver(([e]) => { if (e.isIntersecting) gira(fim.querySelector("svg")); }, { threshold: .4 }).observe(fim);
