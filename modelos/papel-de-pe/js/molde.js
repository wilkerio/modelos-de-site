// O molde plano usa as mesmas peças do cartão. A rolagem empurra a lâmina.
import { cenaDe } from "./cenas.js";
import { caminho, limites } from "./formas.js";
export function molde(vivo) {
  const svg = document.getElementById("folha-molde"), sec = document.getElementById("molde"), c = cenaDe("ipe"), cam = c.camadas;
  // [recorte, largura da dobra na base]
  const [colina] = cam[0].itens, [, t1, t2, i1, i2] = cam[1].itens, [, coreto] = cam[2].itens, [, a1, a2] = cam[3].itens, [grama] = cam[4].itens, sol = c.tras[0], nv = c.tras.slice(-2);
  const lugar = [[colina, 0.3, 0.35, 1], [i1, 4.75, 0.3], [i2, 6.45, 0.38], [coreto, 4.75, 1.9, 1], [t1, 7.95, 0.35, 1], [t2, 8.02, 1.62, 1], [a1, 0.3, 2.15], [a2, 1.72, 2.2], [sol, 3.1, 2.08], [nv[0], 6.72, 1.72], [nv[1], 6.76, 2.28], [grama, 0.3, 3.55, 1]];
  // no celular as mesmas peças cabem numa folha em pé
  const empe = matchMedia("(max-width:900px)").matches, W = empe ? 4.8 : 9.1, H = empe ? 7.05 : 4.28;
  if (empe) [[0.3, 0.3], [0.3, 2.05], [2.1, 2.12], [0.3, 3.5], [3.65, 2.1], [3.65, 3.55], [0.3, 5.1], [1.72, 5.15], [2.25, 3.55], [3.2, 5.1], [3.5, 5.66], [0.3, 6.32]].forEach((l, i) => { lugar[i][1] = l[0]; lugar[i][2] = l[1]; });
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = lugar.map(([p, x, y, vinco]) => { const [x0, , x1, y1] = limites(p.forma), y0 = vinco ? 0 : limites(p.forma)[1], d = caminho(p.forma) + p.furos.map(caminho).join("");
    return `<g transform="translate(${(x - x0).toFixed(3)} ${(y + y1).toFixed(3)})"><path class="pc-guia" d="${d}"/><path class="pc-papel" fill="${c.cores[p.cor]}" fill-rule="evenodd" d="${d}"/><path class="pc-corte" d="${d}"/>${vinco ? `<path class="pc-vinco" d="M${(x0 - 0.06).toFixed(2)} ${-y0}H${(x1 + 0.06).toFixed(2)}"/>` : ""}</g>`; }).join("") +
    `<g class="lamina"><path fill="#ffc21c" d="M.1-.16L.92-1.2L1.1-1.06L.26-.03Z"/><path fill="#c9ccd6" d="M0 0L.1-.16L.26-.03Z"/><path fill="#2a1433" d="M.38-.52L.5-.67L.67-.54L.55-.39Z"/></g>`;
  const gs = [...svg.querySelectorAll("g:not(.lamina)")], cortes = gs.map((g) => g.querySelector(".pc-corte")), lam = svg.querySelector(".lamina");
  if (!vivo) { lam.remove(); return; }
  const comp = cortes.map((p) => p.getTotalLength()), peso = comp.map((l) => Math.sqrt(l)), total = peso.reduce((a, b) => a + b);
  cortes.forEach((p, i) => { p.style.strokeDasharray = comp[i]; });
  let p = 0, alvo = 0, quadro = 0, dentro = false;
  function desenha() {
    let resta = p * total, ponta = null;
    gs.forEach((g, i) => { const f = Math.min(1, Math.max(0, resta / peso[i])); resta -= peso[i]; cortes[i].style.strokeDashoffset = comp[i] * (1 - f); g.classList.toggle("solta", f >= 1);
      if (f > 0 && f < 1 || (f >= 1 && !ponta && i === gs.length - 1)) { const k = cortes[i].getPointAtLength(comp[i] * f), m = g.transform.baseVal[0].matrix; ponta = [k.x + m.e, k.y + m.f]; } });
    if (!ponta) ponta = p < 0.5 ? [0.3, 1.8] : [W - 0.5, H - 0.4]; lam.setAttribute("transform", `translate(${ponta[0].toFixed(3)} ${ponta[1].toFixed(3)})`);
  }
  const anda = () => { quadro = 0; p += (alvo - p) * 0.12; if (Math.abs(alvo - p) < 0.0006) p = alvo; else quadro = requestAnimationFrame(anda); desenha(); };
  const le = () => { if (!dentro) return; const r = sec.getBoundingClientRect(), curso = r.height - innerHeight; alvo = Math.min(1, Math.max(0, (innerHeight * 0.45 - r.top) / (curso + innerHeight * 0.3))); if (!quadro) quadro = requestAnimationFrame(anda); };
  new IntersectionObserver(([e]) => { dentro = e.isIntersecting; le(); }).observe(sec); addEventListener("scroll", le, { passive: true }); desenha();
}
