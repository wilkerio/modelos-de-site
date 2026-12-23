import { cenas, cenaDe } from "./cenas.js";
import { desenhaPlano } from "./plano.js";
import { conta } from "./conta.js";
import { molde } from "./molde.js";
import { pedido } from "./pedido.js";
import { levanta, rodape, semCena } from "./detalhes.js";

const raiz = document.documentElement, passos = [...document.querySelectorAll(".passo")];
passos.forEach((p, i) => {
  p.style.setProperty("--bg", p.dataset.fundo);
  p.querySelector(".figura").innerHTML = desenhaPlano(cenaDe(p.dataset.cena), { id: "passo" + i });
});
document.querySelector(".reserva").innerHTML = desenhaPlano(cenas[0], { id: "reserva" });

// a cor da folha acompanha a ocasião
const vivo = () => raiz.classList.contains("vivo");
const partes = [...passos.map((e) => [e, e.dataset.fundo, e.hasAttribute("data-claro")]), ...[["#conta", "#ff7d54"], ["#molde", "#0d5247", true], ["#montar", "#7cc8ee"], ["#precos", "#fffaf0"], ["#duvidas", "#ffd23f"], [".fim", "#d92f2b", true]].map(([s, c, k]) => [document.querySelector(s), c, !!k])];
let cor = "";
function pinta() {
  const linha = innerHeight * 0.45; let atual = partes[0], barra = partes[0];
  for (const p of partes) { const t = p[0].getBoundingClientRect().top; if (t <= linha) atual = p; if (t <= 60) barra = p; }
  if (!atual[0].classList.contains("passo") || !vivo()) atual = barra; // fora do palco a barra troca quando a folha chega nela
  if (atual[1] === cor) return; cor = atual[1];
  raiz.style.setProperty("--fundo", cor); raiz.classList.toggle("claro", atual[2]); raiz.classList.toggle("gema", cor === "#ffd23f");
  document.querySelector('meta[name="theme-color"]').content = cor;
}
let marcado = false;
const aoRolar = () => { if (!marcado) { marcado = true; requestAnimationFrame(() => { marcado = false; pinta(); }); } };
addEventListener("scroll", aoRolar, { passive: true }); addEventListener("resize", aoRolar); pinta();

conta(vivo()); molde(vivo()); pedido(vivo()); rodape();
if (vivo()) {
  levanta(document.querySelectorAll("h1,h2"));
  let caiu = false; const semPalco = () => { if (caiu) return; caiu = true; raiz.classList.remove("vivo", "pronto"); cor = ""; pinta(); semCena(document.querySelectorAll(".figura")); };
  import("./palco.js").then((m) => m.ligar({ aoFalhar: semPalco, aoPronto: () => raiz.classList.add("pronto") })).catch(semPalco);
}
