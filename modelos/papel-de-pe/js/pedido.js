// Pedido: a pessoa troca cena, papel e frase e vê o cartão mudar.
import { cenas, cenaDe } from "./cenas.js";
import { desenhaPlano } from "./plano.js";
const papeis = [["Verde mata", "#0d5247"], ["Azul fundo", "#152a63"], ["Roxo", "#3a1d6e"], ["Vermelho", "#d92f2b"], ["Gema", "#ffc21c"], ["Coral", "#ff7d54"], ["Rosa", "#ff8fab"], ["Creme", "#fff4df"]];
const destaque = { ipe: "b", baleia: "b", cidade: "b", fogos: "detalhe" };
export function pedido(vivo) {
  const form = document.getElementById("pedido"), previa = document.getElementById("previa"), frase = document.getElementById("frase"), link = document.getElementById("pedir");
  const escolha = { cena: "baleia", fundo: null, destaque: null };
  form.querySelector(".cenas").insertAdjacentHTML("beforeend", cenas.map((c) => `<label><input type="radio" name="cena" value="${c.id}"${c.id === "baleia" ? " checked" : ""}><span>${c.nome}</span></label>`).join(""));
  for (const f of form.querySelectorAll(".papeis")) f.insertAdjacentHTML("beforeend", papeis.map(([n, h]) => `<label title="${n}"><input type="radio" name="${f.dataset.parte}" value="${h}" aria-label="${n}"><i style="--c:${h}"></i></label>`).join(""));
  function escreve() {
    const t = previa.querySelector(".faixa-texto"); if (t) { t.textContent = frase.value; const l = frase.value.length; t.setAttribute("font-size", l > 19 ? 0.24 : l > 15 ? 0.28 : 0.32); }
    const nome = (h) => papeis.find((p) => p[1] === h)?.[0].toLowerCase(), c = cenaDe(escolha.cena);
    const partes = [`cena ${c.nome}`, escolha.fundo && `fundo ${nome(escolha.fundo)}`, escolha.destaque && `destaque ${nome(escolha.destaque)}`, frase.value.trim() && `frase "${frase.value.trim()}"`].filter(Boolean).join(", ");
    link.href = "https://wa.me/5561992495005?text=" + encodeURIComponent(`Oi, Wilker! Quero um site no estilo do Papel de Pé. Montei este cartão no modelo: ${partes}.`);
  }
  function desenha(pula) {
    const c = cenaDe(escolha.cena), cores = { ...c.cores };
    if (escolha.fundo) cores.fundo = escolha.fundo; if (escolha.destaque) cores[destaque[c.id]] = escolha.destaque;
    previa.innerHTML = desenhaPlano(c, { cores, id: "previa", faixa: " " }); escreve();
    if (pula && vivo) previa.querySelectorAll(".cam>g").forEach((g, i) => g.animate([{ transform: "scaleY(.02)" }, { transform: "scaleY(1.06)", offset: 0.7 }, { transform: "none" }], { duration: 520, delay: i * 70, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" }));
  }
  form.addEventListener("change", (e) => { const { name, value } = e.target; if (!(name in escolha)) return; escolha[name] = value; if (name === "cena") { escolha.fundo = escolha.destaque = null; form.querySelectorAll(".papeis input").forEach((i) => { i.checked = false; }); } desenha(name === "cena"); });
  form.addEventListener("submit", (e) => e.preventDefault()); frase.addEventListener("input", escreve); desenha(false);
  if (vivo) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); desenha(true); } }, { threshold: 0.4 }).observe(previa);
}
