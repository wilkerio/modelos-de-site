// O que a pessoa escolheu vale para a página inteira: fotos, fio e pedido.
export const vivo = document.documentElement.classList.contains("vivo");
export const cores = {
  ambar: { nome: "âmbar", rgb: [1, .72, .34], css: "#ffb648", tons: ["#ffb648"] },
  branca: { nome: "branca", rgb: [.93, .97, 1], css: "#eaf3f7", tons: ["#f3f8ff"] },
  azul: { nome: "azul", rgb: [.3, .62, 1.15], css: "#8cc4ff", tons: ["#64aaff"] },
  colorida: { nome: "colorida", rgb: [1, .6, .5], css: "#ff9fa8", tons: ["#ff5a4d", "#ffc23d", "#3fcf8e", "#4ea3ff", "#ff7ac0"] },
};
export const ritmos = { fixa: ["parada", 0], respira: ["respirando", 1], corre: ["correndo", 2], alterna: ["alternando", 3] };
export const estado = { cor: "ambar", ritmo: vivo ? "respira" : "fixa", ligada: !vivo };
const ouvintes = new Set();
export const ouvir = (f) => { ouvintes.add(f); f(estado); };
export const mudar = (n) => { Object.assign(estado, n); ouvintes.forEach((f) => f(estado)); };

// Um relógio só para a página: cada parte entra quando aparece na tela e sai quando some.
const ativos = new Set(); let rodando = false, antes = 0;
function volta(t) {
  const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t;
  ativos.forEach((f) => f(t / 1000, dt));
  if (ativos.size) requestAnimationFrame(volta); else rodando = false;
}
export function quandoVisivel(el, f) {
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { ativos.add(f); if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(volta); } }
    else ativos.delete(f);
  }, { rootMargin: "80px" }).observe(el);
}
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (a, b, x) => { x = limita((x - a) / (b - a)); return x * x * (3 - 2 * x); };
