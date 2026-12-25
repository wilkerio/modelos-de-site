// Cada banho sobe por cima do anterior com a borda ondulada, no ritmo da rolagem.
const caixa = document.querySelector(".banhos"), itens = [...caixa.querySelectorAll("li")], figuras = itens.map((l) => l.querySelector("figure"));
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  caixa.classList.add("vivo"); let perto = false, pedido = 0, nivel = 0;
  const quadro = (t) => {
    pedido = 0; if (!perto) return;
    const b = caixa.getBoundingClientRect(), alvo = Math.max(0, Math.min(1, -b.top / (b.height - innerHeight))) * 3.3;
    nivel += (alvo - nivel) * .16; if (Math.abs(alvo - nivel) < .0005) nivel = alvo;
    const ativo = Math.min(3, Math.floor(nivel + .45)); itens.forEach((l, i) => l.classList.toggle("ativo", i === ativo));
    figuras.forEach((f, i) => {
      if (!i) return; const cheio = Math.max(0, Math.min(1, (nivel - i + .85) / .7));
      if (cheio >= 1) { f.style.clipPath = "none"; return; }
      const topo = 104 - cheio * 110, forca = 2.6 * Math.sin(Math.PI * Math.min(1, cheio * 1.1 + .06)); let p = "";
      for (let k = 0; k <= 24; k++) p += `${(k / 24 * 100).toFixed(1)}% ${(topo + Math.sin(k * .52 + t * .0021) * forca + Math.sin(k * 1.1 - t * .0034) * forca * .4).toFixed(2)}%,`;
      f.style.clipPath = `polygon(${p}100% 101%,0% 101%)`;
    });
    pedido = requestAnimationFrame(quadro);
  };
  new IntersectionObserver(([e]) => { perto = e.isIntersecting; if (perto && !pedido) pedido = requestAnimationFrame(quadro); }, { rootMargin: "20% 0px" }).observe(caixa);
}
