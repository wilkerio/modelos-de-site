// Cabeçalho: menu do celular e cor conforme a seção que está atrás dele.
const topo = document.querySelector(".topo"), abre = document.querySelector(".abre"), menu = document.querySelector(".menu");
const fecha = (v) => { menu.classList.toggle("aberto", v); abre.setAttribute("aria-expanded", v); abre.textContent = v ? "Fechar" : "Menu"; };
abre.addEventListener("click", () => fecha(!menu.classList.contains("aberto")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) fecha(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape") fecha(false); });

const pinta = () => {
  let claro = false;
  for (const s of document.querySelectorAll("[data-claro]")) { const b = s.getBoundingClientRect(); if (b.top < 40 && b.bottom > 40) claro = s.dataset.claro !== "nao"; }
  topo.classList.toggle("claro", claro);
  topo.classList.toggle("solto", !claro && scrollY > innerHeight * .8);
};
addEventListener("scroll", pinta, { passive: true }); addEventListener("luz", pinta); pinta();
