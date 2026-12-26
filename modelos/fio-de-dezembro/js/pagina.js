// Botões, menu, conta do pedido. Funciona mesmo se as cenas de luz não abrirem.
import { cores, ritmos, estado, mudar, ouvir, vivo } from "./estado.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

const topo = $(".topo"), abre = $(".abre");
const fecha = () => { topo.classList.remove("aberto"); abre.setAttribute("aria-expanded", "false"); };
abre.addEventListener("click", () => abre.setAttribute("aria-expanded", String(topo.classList.toggle("aberto"))));
$$(".menu a").forEach((a) => a.addEventListener("click", fecha));
addEventListener("keydown", (e) => { if (e.key === "Escape") fecha(); });
const solta = () => topo.classList.toggle("solto", scrollY > innerHeight * .6);
addEventListener("scroll", solta, { passive: true }); solta();

const conselhos = {
  ambar: "Âmbar é a cor da lâmpada antiga. Fica bem em madeira, tijolo e varanda.",
  branca: "Branca recorta o telhado e as janelas. É a escolha de fachada clara e de vitrine.",
  azul: "Azul acalma e aparece de longe. Peça só em árvore e jardim, porque escurece a porta de entrada.",
  colorida: "Colorida é a da casa de vó. Use em um lugar só, na varanda ou na árvore, e deixe o resto quieto.",
};
$$("[data-cor]").forEach((b) => b.addEventListener("click", () => mudar({ cor: b.dataset.cor, ligada: true })));
$$("[data-ritmo]").forEach((b) => b.addEventListener("click", () => mudar({ ritmo: b.dataset.ritmo, ligada: true })));
if (!vivo) $$("[data-ritmo]").forEach((b) => { b.closest(".grupo").hidden = true; b.closest(".grupo").style.display = "none"; });

let lugar = "Casa";
const metros = $("#metros"), chave = $(".interruptor");
chave.addEventListener("click", () => mudar({ ligada: !estado.ligada }));
ouvir((e) => {
  document.documentElement.style.setProperty("--luz", cores[e.cor].css);
  $$("[data-cor]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cor === e.cor)));
  $$("[data-ritmo]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ritmo === e.ritmo)));
  const c = $(".conselho"); if (c.textContent !== conselhos[e.cor]) c.textContent = conselhos[e.cor];
  chave.setAttribute("aria-checked", String(e.ligada)); $("b", chave).textContent = e.ligada ? "Luzes acesas" : "Luzes apagadas";
  conta();
});

$$("[data-lugar]").forEach((b) => b.addEventListener("click", () => { lugar = b.dataset.lugar; $$("[data-lugar]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); conta(); }));
metros.addEventListener("input", conta);
function conta() {
  const m = +$("#metros").value, n = m * 10, w = n * .5, f = (v) => v.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  $("#n-metros").textContent = m; $("#n-luzes").textContent = f(n);
  $("#gasto").textContent = `A 0,5 W cada, dão ${f(w)} W. Acesas 6 horas por noite, gastam ${f(w * 180 / 1000)}\u00a0kWh em 30 dias.`;
  const t = `Olá! Quero um site no estilo do Fio de Dezembro. No teste eu montei: ${lugar.toLowerCase()}, ${m} metros, ${n} lâmpadas, luz ${cores[estado.cor].nome}${vivo ? ", " + ritmos[estado.ritmo][0] : ""}.`;
  $("#mandar").href = "https://wa.me/5561992495005?text=" + encodeURIComponent(t);
  dispatchEvent(new CustomEvent("metros", { detail: m }));
}
