// As cópias balançam no varal; passar a mão ou rolar a página empurra.
const varal = document.querySelector(".varal"), copias = [...varal.querySelectorAll("figure")].map((el, i) => ({ el, a: 0, v: 0, fase: i * 1.7 }));
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let visivel = false, pedido = 0, antes = scrollY, ult = 0;
  const quadro = (t) => {
    pedido = 0; if (!visivel) return;
    const dt = Math.min(.033, (t - ult) / 1000 || .016), vento = Math.max(-60, Math.min(60, scrollY - antes)); ult = t; antes = scrollY;
    for (const c of copias) { c.v += (-c.a * 16 - c.v * 1.3 + Math.sin(t * .0011 + c.fase) * 26 + vento * 1.6) * dt; c.a = Math.max(-11, Math.min(11, c.a + c.v * dt)); c.el.style.setProperty("--r", c.a.toFixed(2) + "deg"); }
    pedido = requestAnimationFrame(quadro);
  };
  varal.addEventListener("pointermove", (e) => { const f = e.target.closest("figure"), c = f && copias.find((o) => o.el === f); if (c) c.v += Math.max(-6, Math.min(6, -e.movementX * .6)); });
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel && !pedido) { antes = scrollY; ult = performance.now(); pedido = requestAnimationFrame(quadro); } }).observe(varal);
}
