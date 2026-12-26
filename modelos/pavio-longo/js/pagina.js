// menu do celular e a foto da escada que anda com a rolagem
export function menu() {
  const topo = document.querySelector(".topo"), botao = topo.querySelector(".abre-menu");
  const muda = (abre) => { topo.classList.toggle("aberto", abre); botao.setAttribute("aria-expanded", abre); };
  botao.addEventListener("click", () => muda(!topo.classList.contains("aberto")));
  topo.addEventListener("click", (e) => { if (e.target.closest("nav a, .marca")) muda(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && topo.classList.contains("aberto")) { muda(false); botao.focus(); } });
  document.addEventListener("click", (e) => { if (!topo.contains(e.target)) muda(false); });
}

export function detalhes() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const noite = document.querySelector(".noite"), foto = noite.querySelector("img");
  let pede = 0;
  const anda = () => {
    pede = 0;
    const r = noite.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = (innerHeight - r.top) / (innerHeight + r.height);
    foto.style.setProperty("--anda", ((0.5 - p) * 0.13 * r.height).toFixed(1) + "px");
  };
  addEventListener("scroll", () => { pede ||= requestAnimationFrame(anda); }, { passive: true });
  anda();
}
