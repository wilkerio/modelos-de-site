// a vela mede as horas: cada hora de leitura gasta um pedaço da cera
const TIPOS = [
  "Um conto comprido, do tipo que se lê de um fôlego só.",
  "Um punhado de contos, com pausa para o chá.",
  "Uma novela curta, daquelas que terminam na mesma noite em que começam.",
  "Uma novela inteira, com tempo de voltar ao trecho bonito.",
  "Um romance curto, da primeira à última página.",
  "Um romance de bom tamanho. Escolha a poltrona com cuidado.",
  "Um romance gordo. Você vai ver a última vela acender.",
  "Quase a noite toda. Leve um calhamaço e avise em casa.",
];
const TOPO = 130, BASE = 584, HORAS = 8, PASSO = 50;

export function vela() {
  const barra = document.getElementById("horas"), q = (id) => document.getElementById(id);
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let marcas = "";
  for (let h = 1; h <= HORAS; h++) {
    const y = TOPO + h * PASSO;
    marcas += `<g data-h="${h}"><line x1="342" x2="${h % 2 ? 358 : 368}" y1="${y}" y2="${y}"/><text x="378" y="${y + 7}">${h} h</text></g>`;
  }
  q("marcas").innerHTML = marcas;
  let atual = 0, alvo = 0, quadro = 0;

  const desenha = (h) => {
    const y = TOPO + h * PASSO, e = 142, d = 278, gasta = Math.min(1, h / 3);
    q("cera").setAttribute("d", `M${e} ${BASE}V${y + 12}c4-14 14-10 24-15 14-7 24 5 44 5s30-12 44-6c12 5 22 2 24 16V${BASE}z`);
    let t = "";
    // sombra riscada, como nas gravuras: linhas curtas à esquerda e longas à direita
    for (let k = 0, v = BASE - 5; v > y + 16; k++, v -= 6.4) {
      const l = 46 + 26 * Math.sin(k * 1.7) + 12 * Math.sin(k * 0.6);
      t += `M${d - 2} ${v}q${-l / 2} 5 ${-l} 1`;
      if (k % 2) t += `M${e + 2} ${v}q8 3 ${14 + 7 * Math.sin(k * 2.3)} 3`;
    }
    q("tracos").setAttribute("d", t);
    const pingo = (x, c, l) => { const f = Math.min(BASE - 10, y + 8 + c); return `M${x} ${y + 2}V${f}a${l} ${l} 0 0 0 ${l * 2} 0V${y + 2}z`; };
    q("pingos").setAttribute("d", pingo(e - 3, 40 + gasta * 90, 8) + pingo(e + 25, 22 + gasta * 40, 6) + pingo(d - 34, 30 + gasta * 62, 7));
    q("fogo").setAttribute("transform", `translate(0 ${y - 2})`);
    document.querySelectorAll("#marcas g").forEach((g) => g.classList.toggle("passou", +g.dataset.h <= h + 0.02));
  };
  let antes = 0;
  const acende = () => { if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(queima); } };
  const queima = (agora) => {
    quadro = 0;
    // mesma velocidade em aparelho rápido ou lento
    atual += (alvo - atual) * (1 - Math.exp(-Math.max(0, agora - antes) / 120));
    antes = agora;
    if (Math.abs(alvo - atual) < 0.01) atual = alvo;
    desenha(atual);
    if (atual !== alvo) quadro = requestAnimationFrame(queima);
  };
  const muda = () => {
    const h = +barra.value;
    q("horas-diz").textContent = h === 1 ? "1 hora" : `${h} horas`;
    q("paginas").textContent = h * 40;
    q("indicacao").textContent = TIPOS[h - 1];
    barra.style.setProperty("--ate", ((h - 1) / (HORAS - 1)) * 100 + "%");
    barra.setAttribute("aria-valuetext", h === 1 ? "1 hora" : `${h} horas`);
    alvo = h;
    if (calmo) { atual = h; desenha(h); } else acende();
  };
  desenha(calmo ? 3 : 0);
  barra.addEventListener("input", muda);
  // só começa a derreter quando a pessoa chega
  if (calmo) return muda();
  new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { o.disconnect(); muda(); } }, { threshold: 0.3 }).observe(document.querySelector(".castical"));
}
