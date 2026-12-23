import { cenaDe } from "./cenas.js";
import { caminho } from "./formas.js";
// Título que se levanta pela base, palavra por palavra. Sem animação ele já está de pé.
export function levanta(titulos) {
  const olho = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; olho.unobserve(e.target);
    e.target.querySelectorAll(".pula").forEach((s, i) => s.animate([{ transform: "perspective(500px) rotateX(-88deg)" }, { transform: "perspective(500px) rotateX(14deg)", offset: 0.62 }, { transform: "none" }], { duration: 760, delay: 80 + i * 75, easing: "cubic-bezier(.25,.7,.3,1)", fill: "backwards" }));
  }), { threshold: 0.3 });
  titulos.forEach((t) => { t.innerHTML = t.textContent.trim().split(/\s+/).map((p) => `<span class="pula">${p}</span>`).join(" "); olho.observe(t); });
}
// Casario do cartão de fim de ano fechando a página
export function rodape() {
  const c = cenaDe("fogos"), it = (l) => [...l].sort((a, b) => a.n - b.n).map((i) => `<path fill="${c.cores[i.cor]}" fill-rule="evenodd" d="${caminho(i.forma)}${i.furos.map(caminho).join("")}"/>`).join("");
  const um = c.camadas.slice(0, 3).map((k) => `<g>${it(k.itens)}</g>`).join("");
  document.querySelector(".rodape-cena").innerHTML = `<svg viewBox="0 -2.02 12.12 2.02" preserveAspectRatio="xMidYMax slice"><g transform="translate(2.02)">${um}</g><g transform="translate(6.06) scale(-1 1)">${um}</g><g transform="translate(10.1)">${um}</g></svg>`;
}
