// A mesma cena vista de frente, em SVG: primeira tela enquanto o 3D carrega, modo parado e seção de pedido.
import { LARGURA, PAGINA } from "./cenas.js";
import { caminho } from "./formas.js";
const item = (i, cores) => `<path fill="${cores[i.cor]}" fill-rule="evenodd" d="${caminho(i.forma)}${i.furos.map(caminho).join("")}"/>`;
const emOrdem = (l) => [...l].sort((a, b) => a.n - b.n);
const sombra = (id) => `<filter id="${id}" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx=".05" dy=".06" stdDeviation=".05" flood-color="#1a0b22" flood-opacity=".38"/></filter>`;

export function desenhaPlano(cena, { cores = cena.cores, id = cena.id, faixa = "" } = {}) {
  const w = LARGURA / 2, queda = 0.3; // cada camada desce um pouco, como quem olha de cima
  const camadas = cena.camadas.map((c, i) => `<g class="cam" style="--i:${i + 1}" transform="translate(0 ${(c.d * queda).toFixed(3)})"><g filter="url(#s-${id})">${emOrdem(c.itens).map((x) => item(x, cores)).join("")}</g></g>`).join("");
  const texto = faixa ? `<g transform="translate(0 ${(PAGINA * queda + 0.04).toFixed(3)})" filter="url(#s-${id})"><path fill="#fff4df" d="M-1.75-.42L1.75-.42L1.62-.2L1.75 .02L-1.75 .02L-1.62-.2Z"/><text class="faixa-texto" x="0" y="-.1" text-anchor="middle" font-size=".3" fill="#2a1433" textLength="" >${faixa}</text></g>` : "";
  return `<svg viewBox="-2.35 -3.2 4.7 4.45" role="img" aria-label="Cartão pop-up aberto: ${cena.nome}"><defs>${sombra("s-" + id)}</defs>
    <path fill="${cores.chao}" filter="url(#s-${id})" d="M${-w} 0H${w}L${w + 0.12} ${PAGINA * queda}H${-w - 0.12}Z"/><path fill="${cores.fundo}" d="M${-w}-${PAGINA}H${w}V0H${-w}Z"/>
    <g filter="url(#s-${id})">${emOrdem(cena.tras).map((x) => item(x, cores)).join("")}</g>${camadas}${texto}</svg>`.replace(' textLength=""', "");
}
