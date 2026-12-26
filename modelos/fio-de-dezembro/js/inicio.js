// Roda antes de tudo: marca a página como viva só se houver movimento permitido.
const h = document.documentElement;
h.classList.add("js");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) h.classList.add("vivo");
