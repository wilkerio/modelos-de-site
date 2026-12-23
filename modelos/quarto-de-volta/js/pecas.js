// As cinco peças, os esmaltes e as arrumações. O mesmo desenho serve para o SVG e para a parede 3D.
// Cada camada é [papel da cor, desenho em um quadro de 100 por 100]. Papéis: a principal, b apoio, f fundo.
export const PECAS = {
  mare: { nome: "Maré", preco: 19, fala: "Duas faixas saem do canto. Giradas, viram roda, onda ou peixe.",
    camadas: [["a", "M0 0H100A100 100 0 0 1 0 100Z"], ["f", "M62 0A62 62 0 0 1 0 62V45A45 45 0 0 0 45 0Z"], ["b", "M100 74V100H74A26 26 0 0 1 100 74Z"]] },
  semente: { nome: "Semente", preco: 19, fala: "Uma folha partida ao meio. Quatro juntas abrem uma flor.",
    camadas: [["a", "M0 0A100 100 0 0 1 100 100Z"], ["b", "M0 0A100 100 0 0 0 100 100Z"]] },
  degrau: { nome: "Degrau", preco: 21, fala: "Escada de um lado, respiro do outro. Boa para parede comprida.",
    camadas: [["a", "M0 0H100V25H75V50H50V75H25V100H0Z"], ["b", "M75 75H100V100H75Z"]] },
  vela: { nome: "Vela", preco: 19, fala: "Curva para dentro, ponta para fora. De longe parece vento.",
    camadas: [["a", "M0 0H100A100 100 0 0 0 0 100Z"], ["b", "M100 50V100H50A50 50 0 0 1 100 50Z"]] },
  arco: { nome: "Arco", preco: 23, fala: "Meia-lua em cima, janela embaixo. A mais arquitetônica das cinco.",
    camadas: [["a", "M0 0H100A50 50 0 0 1 0 0Z"], ["b", "M22 100A28 28 0 0 1 78 100Z"]] },
};

export const CORES = {
  cobalto: { nome: "Cobalto", a: "#1233b5", b: "#7db0ea", f: "#f3f6f5" },
  inverso: { nome: "Noite", a: "#f3f6f5", b: "#7db0ea", f: "#1233b5" },
  ipe: { nome: "Ipê", a: "#ffb800", b: "#1233b5", f: "#fbf6e6" },
  piscina: { nome: "Piscina", a: "#00808c", b: "#a5dcd2", f: "#f0f7f4" },
  mata: { nome: "Mata", a: "#17573b", b: "#b9cf5b", f: "#f2f5ea" },
  urucum: { nome: "Urucum", a: "#cf3d22", b: "#f5b59b", f: "#fbf2ec" },
};

const sorte = (c, r) => { const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453; return n - Math.floor(n); };
const m = (n, d) => ((n % d) + d) % d;
// quantos quartos de volta cada posição recebe
export const ARRANJOS = {
  roda: { nome: "Roda", frase: "em roda", k: (c, r) => [[2, 3], [1, 0]][m(r, 2)][m(c, 2)] },
  fila: { nome: "Fila", frase: "em fila", k: () => 0 },
  onda: { nome: "Onda", frase: "em onda", k: (c, r) => (m(c + r, 2) ? 1 : 3) },
  catavento: { nome: "Cata-vento", frase: "em cata-vento", k: (c, r) => [[0, 1], [3, 2]][m(r, 2)][m(c, 2)] },
  acaso: { nome: "Acaso", frase: "ao acaso", k: (c, r) => Math.floor(sorte(c + 3, r + 7) * 4) },
};
export { sorte };

const NS = "http://www.w3.org/2000/svg";
export function parede(caixa, { peca = "mare", cor = "cobalto", arranjo = "roda", colunas = 6, linhas = 4, junta = 1.6 }) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${colunas * 100} ${linhas * 100}`);
  svg.setAttribute("class", "pd");
  svg.setAttribute("aria-hidden", "true");
  const tinta = CORES[cor], j = junta, partes = [];
  for (let r = 0; r < linhas; r++) for (let c = 0; c < colunas; c++) {
    partes.push(`<svg x="${c * 100 + j}" y="${r * 100 + j}" width="${100 - 2 * j}" height="${100 - 2 * j}" viewBox="0 0 100 100" overflow="visible"><g data-c="${c}" data-r="${r}" style="--k:${ARRANJOS[arranjo].k(c, r)};--d:${(c + r) * 45}ms"><rect width="100" height="100" fill="${tinta.f}"/>${PECAS[peca].camadas.map(([p, d]) => `<path fill="${tinta[p]}" d="${d}"/>`).join("")}</g></svg>`);
  }
  svg.innerHTML = partes.join("");
  caixa.replaceChildren(svg);
  return svg;
}
// dá mais um quarto de volta em toda a parede, em onda
export function gira(svg, quais = () => true) {
  for (const g of svg.querySelectorAll("g[data-c]")) if (quais(+g.dataset.c, +g.dataset.r)) g.style.setProperty("--k", +g.style.getPropertyValue("--k") + 1);
}
