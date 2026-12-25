// Tira de teste: as faixas recebem luz uma por uma; tocar num tempo expõe a folha inteira.
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const folha = document.querySelector(".folha"), faixas = [...folha.querySelectorAll(".faixas i")], tempos = [...document.querySelectorAll(".tempos button")], fala = document.querySelector(".veredito p"), volta = document.querySelector(".volta"), inicio = fala.textContent;
const LUZ = ["brightness(2.3) contrast(.62)", "brightness(1.5) contrast(.86)", "brightness(1.02) contrast(1.12)", "brightness(.55) contrast(1.12)", "brightness(.2) contrast(1.1)"];
const DIZ = ["2 segundos: quase papel branco. O píer mal apareceu.", "4 segundos: dá para ver, mas falta preto. Fica com cara de neblina.", "8 segundos: preto de verdade e céu com nuvem. É este.", "16 segundos: pesado. A água começou a sumir.", "32 segundos: passou muito. Só restou a silhueta."];
const expoe = (i) => { faixas.forEach((f, k) => f.style.setProperty("--f", LUZ[i < 0 ? k : i])); tempos.forEach((b, k) => b.setAttribute("aria-pressed", k === i)); fala.textContent = i < 0 ? inicio : DIZ[i]; volta.hidden = i < 0; };
let escolheu = false;
tempos.forEach((b, i) => b.addEventListener("click", () => { escolheu = true; expoe(i); }));
volta.addEventListener("click", () => { expoe(-1); tempos[0].focus({ preventScroll: true }); });
if (!calmo) {
  folha.classList.add("espera");
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); faixas.forEach((f, k) => setTimeout(() => escolheu || f.style.setProperty("--f", LUZ[k]), 250 + k * 380)); }, { threshold: .35 }).observe(folha);
}

// Envelope: monta o resumo e a mensagem.
const env = document.querySelector(".envelope"), conta = env.querySelector("output"), resumo = env.querySelector(".resumo"), envia = env.querySelector(".envia"), numero = env.querySelector(".n");
let rolos = 1;
const monta = () => {
  const g = (n) => env.querySelector(`[data-g="${n}"][aria-pressed="true"]`).textContent, quer = [...env.querySelectorAll('[data-s][aria-pressed="true"]')].map((b) => b.dataset.s);
  const lista = quer.length > 1 ? quer.slice(0, -1).join(", ") + " e " + quer.at(-1) : quer[0], filme = `${rolos} ${rolos > 1 ? "rolos" : "rolo"} ${g("formato")}, ${g("cor").toLowerCase()}`;
  conta.textContent = rolos; numero.textContent = rolos > 1 ? `${rolos} rolos` : "1 rolo";
  resumo.textContent = lista ? `${filme}: ${lista}.` : `${filme}. Falta marcar o que você quer.`;
  envia.href = "https://wa.me/5561992495005?text=" + encodeURIComponent(`Quero um site no estilo do Vinte Graus. Testei o envelope com ${filme}${lista ? ": " + lista : ""}.`);
};
env.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.mais) rolos = Math.max(1, Math.min(20, rolos + +b.dataset.mais));
  else if (b.dataset.g) env.querySelectorAll(`[data-g="${b.dataset.g}"]`).forEach((o) => o.setAttribute("aria-pressed", o === b));
  else b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
  monta();
});
monta();
