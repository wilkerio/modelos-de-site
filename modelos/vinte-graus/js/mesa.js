const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Interruptor da luz branca.
const luz = document.querySelector(".luz"), chave = luz.querySelector(".chave");
const acende = (v) => { luz.classList.toggle("acesa", v); chave.setAttribute("aria-pressed", v); chave.lastElementChild.textContent = v ? "Apagar" : "Acender"; luz.dataset.claro = v ? "" : "nao"; dispatchEvent(new Event("luz")); };
luz.classList.add("vivo"); let mexeu = false;
chave.addEventListener("click", () => { mexeu = true; acende(!luz.classList.contains("acesa")); });
if (calmo) acende(true);
else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => mexeu || acende(true), 1300); } }, { threshold: .55 }).observe(luz);

// Lupa: uma cópia positiva das tiras, ampliada, vista só dentro do círculo.
const negs = document.querySelector(".negs"), lupa = negs.querySelector(".lupa"), dentro = lupa.firstElementChild, tiras = [...negs.querySelectorAll(":scope > .filme")], Z = 1.9;
const copias = tiras.map((t) => { const c = t.cloneNode(true); c.querySelectorAll("img").forEach((i) => { i.alt = ""; }); c.querySelectorAll("figcaption").forEach((f) => f.remove()); dentro.append(c); return c; });
lupa.hidden = false; negs.classList.add("com-lupa");
const volta = [0, 1, 5, 4, 3, 2, 3, 4, 5, 1]; // caminho que não passa por cima do texto
let pontos = [], raio = 0, x = 0, y = 0, ax = 0, ay = 0, solta = 0, visivel = false, pedido = 0;
const mede = () => {
  raio = lupa.offsetWidth / 2; pontos = [];
  tiras.forEach((t, i) => {
    Object.assign(copias[i].style, { left: t.offsetLeft + "px", top: t.offsetTop + "px", width: t.offsetWidth + "px" });
    for (const f of [.27, .73]) pontos.push([t.offsetLeft + t.offsetWidth * f, t.offsetTop + t.offsetHeight / 2]);
  });
};
const poe = () => { lupa.style.transform = `translate(${x - raio}px, ${y - raio}px)`; dentro.style.transform = `translate(${raio - x * Z}px, ${raio - y * Z}px) scale(${Z})`; };
const quadro = (t) => {
  pedido = 0; if (!visivel) return;
  if (t > solta) { const p = pontos[volta[Math.floor(t / 2600) % volta.length]]; ax = p[0]; ay = p[1]; }
  const v = t > solta ? .045 : .2; x += (ax - x) * v; y += (ay - y) * v; poe(); pedido = requestAnimationFrame(quadro);
};
const leva = (e) => { const b = negs.getBoundingClientRect(); ax = e.clientX - b.left; ay = e.clientY - b.top - (e.pointerType === "touch" ? raio * .5 : 0); solta = performance.now() + 3500; if (calmo) { x = ax; y = ay; poe(); } };
negs.addEventListener("pointermove", leva); negs.addEventListener("pointerdown", leva);
new ResizeObserver(() => { mede(); if (!x || calmo) { [x, y] = pontos[0]; poe(); } }).observe(negs);
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel && !calmo && !pedido) pedido = requestAnimationFrame(quadro); }).observe(negs);
