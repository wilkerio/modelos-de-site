// Roda antes de desenhar a página. "vivo" liga o palco 3D; sem ela, a página é parada e completa.
(function () {
  var raiz = document.documentElement;
  raiz.classList.add("js");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) raiz.classList.add("vivo");
})();
