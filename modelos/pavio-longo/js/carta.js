// o nome é escrito à tinta e a carta fecha com cera; tudo fica só na tela
export function carta() {
  const campo = document.getElementById("nome"), escrito = document.getElementById("escrito");
  const folha = document.getElementById("carta"), botao = document.getElementById("fechar");
  const PADRAO = escrito.textContent;
  let antes = "";

  const escreve = (texto, tudo) => {
    const igual = tudo ? 0 : [...texto].findIndex((c, i) => c !== antes[i]);
    escrito.textContent = "";
    escrito.setAttribute("aria-label", texto);
    [...texto].forEach((c, i) => {
      const l = document.createElement("i");
      l.textContent = c;
      l.setAttribute("aria-hidden", "true");
      if (igual < 0 || i < igual) l.style.cssText = "animation:none;clip-path:none";
      else l.style.setProperty("--i", i - igual);
      escrito.append(l);
    });
    antes = texto;
    document.getElementById("para").textContent = "Para " + texto;
    // nome comprido diminui para caber na linha
    escrito.style.fontSize = "";
    const cabe = escrito.parentElement.clientWidth, tem = escrito.scrollWidth;
    if (tem > cabe) escrito.style.fontSize = parseFloat(getComputedStyle(escrito).fontSize) * (cabe / tem) * 0.97 + "px";
  };
  const abre = () => { folha.classList.remove("fechada"); botao.textContent = "Fechar com cera"; };

  campo.addEventListener("input", () => { abre(); escreve(campo.value.trim() || PADRAO); });
  campo.addEventListener("keydown", (e) => { if (e.key === "Enter") botao.click(); });
  botao.addEventListener("click", () => {
    if (folha.classList.contains("fechada")) return abre();
    folha.classList.add("fechada");
    botao.textContent = "Abrir de novo";
    if (innerWidth <= 760) folha.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { o.disconnect(); if (!campo.value) escreve(PADRAO, true); } }, { threshold: 0.4 }).observe(folha);
}
