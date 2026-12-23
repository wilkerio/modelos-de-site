import { PECAS } from "./pecas.js";

// a mesma peça Maré em cada fase: [fundo, desenho, apoio]
const FASES = {
  barro: ["#a45a38", null, null],
  biscoito: ["#e3b08f", null, null],
  pintura: ["#d9d5cc", "#2b2733", "#6a6674"],
  fogo: ["#ff9a2e", "#8c1f05", "#d9480f"],
  pronto: ["#f3f6f5", "#1233b5", "#7db0ea"],
};
const LISO = new Set(["fogo", "pronto"]);

export function forno() {
  const lista = document.getElementById("etapas");
  for (const el of lista.querySelectorAll(".estado")) {
    const nome = el.dataset.estado, [fundo, a, b] = FASES[nome];
    const cor = { a, b, f: fundo };
    const desenho = a ? PECAS.mare.camadas.map(([p, d]) => `<path fill="${cor[p]}" d="${d}"/>`).join("") : "";
    const grao = LISO.has(nome) ? "" : `<filter id="grao-${nome}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="${nome === "barro" ? ".55 .5" : ".9"}" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .1  0 0 0 0 .05  0 0 0 1.5 -.62"/></filter><rect width="100" height="100" filter="url(#grao-${nome})" opacity="${nome === "barro" ? .75 : .4}"/>`;
    const luz = nome === "pronto" ? `<path fill="#fff" opacity=".5" d="M14 12h15v19H14zM32 12h15v19H32zM14 34h15v19H14zM32 34h15v19H32z" transform="skewX(-8) translate(7 0)"/>` : "";
    el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${fundo}"/>${desenho}${grao}${luz}</svg>`;
  }

  // a linha da temperatura passa pelo meio de cada peça
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), linha = document.createElementNS(NS, "path");
  svg.setAttribute("class", "curva"); svg.setAttribute("aria-hidden", "true"); svg.append(linha);
  const li = document.createElement("li"); li.className = "curva-item"; li.setAttribute("role", "presentation"); li.append(svg); lista.append(li);
  function tracar() {
    const caixa = lista.getBoundingClientRect(), em = innerWidth > 860;
    const pontos = [...lista.querySelectorAll(".estado")].map((e) => { const q = e.getBoundingClientRect(); return [q.left - caixa.left + q.width / 2, q.top - caixa.top + q.height / 2]; });
    let d;
    if (em) {
      const fim = innerWidth - caixa.left;
      d = `M${-caixa.left} ${pontos[0][1]}`; let [x0, y0] = [-caixa.left, pontos[0][1]];
      for (const [x, y] of [...pontos, [fim, pontos.at(-1)[1]]]) { const mx = x0 + (x - x0) * (y > y0 ? .84 : .45); d += `C${mx} ${y0} ${mx} ${y} ${x} ${y}`; [x0, y0] = [x, y]; }
    } else d = `M${pontos[0].join(" ")}V${pontos.at(-1)[1]}`;
    linha.setAttribute("d", d);
  }
  new ResizeObserver(tracar).observe(lista);

  if (!document.documentElement.classList.contains("vivo")) return;
  // a linha avança com a rolagem; sem rolagem ela fica inteira
  const avancar = () => {
    const q = lista.getBoundingClientRect(), v = innerHeight, larga = innerWidth > 860;
    const p = larga ? (v * .92 - q.top) / (v * .72) : (v * .7 - q.top) / q.height;
    lista.style.setProperty("--resta", `${(1 - Math.min(1, Math.max(0, p))) * 100}%`);
  };
  addEventListener("scroll", avancar, { passive: true }); addEventListener("resize", avancar); avancar();
}
