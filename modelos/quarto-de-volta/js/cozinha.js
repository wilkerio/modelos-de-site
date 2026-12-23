import { PECAS, CORES, ARRANJOS } from "./pecas.js";

const vivo = () => document.documentElement.classList.contains("vivo");
const desenho = (peca, cor) => `<rect width="100" height="100" fill="${CORES[cor].f}"/>` + PECAS[peca].camadas.map(([p, d]) => `<path fill="${CORES[cor][p]}" d="${d}"/>`).join("");
const mini = (peca, cor) => `<svg viewBox="0 0 100 100" aria-hidden="true">${desenho(peca, cor)}</svg>`;

export function cozinha({ aoMudar }) {
  const grade = document.getElementById("azulejos"), resumo = document.getElementById("resumo");
  const estreita = matchMedia("(max-width: 860px)");
  const estado = { peca: "mare", cor: "cobalto", arranjo: "roda" };
  let colunas = 0, pecas = [], mao = 0;

  const rotulo = (t) => t.el.setAttribute("aria-label", `Azulejo da linha ${t.r + 1}, coluna ${t.c + 1}, girado ${((t.k % 4) + 4) % 4 * 90} graus`);
  const pousar = (t, k) => { t.k = k; t.g.style.setProperty("--k", k); rotulo(t); };
  const alvo = (t) => (estado.arranjo === "acaso" ? Math.floor(Math.random() * 4) : ARRANJOS[estado.arranjo].k(t.c, t.r));

  function montar() {
    colunas = estreita.matches ? 5 : 8;
    grade.style.setProperty("--colunas", colunas);
    grade.replaceChildren(); pecas = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < colunas; c++) {
      const el = document.createElement("button");
      el.type = "button"; el.className = "azulejo"; el.tabIndex = r + c ? -1 : 0;
      el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="giro">${desenho(estado.peca, estado.cor)}</g></svg>`;
      const t = { el, g: el.querySelector("g"), c, r, k: 0 };
      pousar(t, ARRANJOS[estado.arranjo].k(c, r));
      el.addEventListener("click", () => { t.g.style.setProperty("--d", "0ms"); pousar(t, t.k + 1); mao++; contar(); });
      pecas.push(t); grade.append(el);
    }
  }
  // setas andam pela parede; só um azulejo fica na ordem do Tab
  grade.addEventListener("keydown", (e) => {
    const passo = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: colunas, ArrowUp: -colunas }[e.key];
    const i = pecas.findIndex((t) => t.el === document.activeElement);
    if (!passo || i < 0) return;
    e.preventDefault();
    const n = pecas[i + passo]; if (!n) return;
    pecas[i].el.tabIndex = -1; n.el.tabIndex = 0; n.el.focus();
  });

  function contar() {
    const giros = mao ? ` ${mao === 1 ? "Um giro foi seu." : `${mao} giros foram seus.`}` : "";
    resumo.textContent = `${PECAS[estado.peca].nome} em ${CORES[estado.cor].nome.toLowerCase()}, ${ARRANJOS[estado.arranjo].frase}. R$ ${PECAS[estado.peca].preco} a peça.${giros}`;
  }
  function arrumar() {
    mao = 0;
    for (const t of pecas) {
      t.g.style.setProperty("--d", `${(t.c + t.r) * 45}ms`);
      const falta = (((alvo(t) - t.k) % 4) + 4) % 4;
      pousar(t, t.k + falta);
    }
  }
  function vestir() {
    for (const t of pecas) {
      const troca = () => { t.g.innerHTML = desenho(estado.peca, estado.cor); };
      if (!vivo()) { troca(); continue; }
      const espera = (t.c + t.r) * 45;
      t.el.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 360, delay: espera, easing: "ease-in-out" });
      clearTimeout(t.fila); t.fila = setTimeout(troca, espera + 180);
    }
  }

  function opcoes(id, lista, chave, figura) {
    document.getElementById(id).innerHTML = Object.entries(lista).map(([k, v]) =>
      `<label class="opcao"><input type="radio" name="${chave}" value="${k}"${estado[chave] === k ? " checked" : ""}>${figura ? figura(k) : ""}<span>${v.nome}</span></label>`).join("");
  }
  opcoes("op-peca", PECAS, "peca", (k) => mini(k, "cobalto"));
  opcoes("op-cor", CORES, "cor", (k) => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${CORES[k].f}"/><path fill="${CORES[k].a}" d="M0 0H100L0 100Z"/><path fill="${CORES[k].b}" d="M100 60V100H60Z"/></svg>`);
  opcoes("op-arranjo", ARRANJOS, "arranjo");

  const form = document.getElementById("controles");
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("change", (e) => {
    estado[e.target.name] = e.target.value;
    if (e.target.name === "arranjo") arrumar(); else vestir();
    contar(); aoMudar({ ...estado });
  });
  // "Acaso" tocado de novo embaralha de novo
  form.addEventListener("click", (e) => { if (e.target.value === "acaso" && estado.arranjo === "acaso") { arrumar(); contar(); } });
  estreita.addEventListener("change", montar);
  montar(); contar(); aoMudar({ ...estado });

  return (peca, cor, arranjo) => {
    Object.assign(estado, { peca, cor, arranjo });
    for (const i of form.querySelectorAll("input")) i.checked = estado[i.name] === i.value;
    arrumar(); vestir(); contar(); aoMudar({ ...estado });
  };
}
