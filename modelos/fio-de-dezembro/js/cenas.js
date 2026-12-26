// As cinco fotos que acendem e os três fios.
import { criaLuz } from "./luz.js";
import { criaFio } from "./fio.js";
import { estado, ouvir, quandoVisivel, limita, suave, vivo } from "./estado.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const anda = (v, alvo, passo) => v < alvo ? Math.min(alvo, v + passo) : Math.max(alvo, v - passo);
const tenta = (f) => { try { return f(); } catch (e) { console.warn("Sem cena de luz:", e.message); return null; } };

// Uma foto parada que acende quando chega na tela (ou quando a chave manda).
function fotoSimples(id, foto, alvo, rapidez) {
  const caixa = $(id), tela = $("canvas", caixa), img = $("img", caixa);
  const luz = tenta(() => criaLuz(tela, [{ img, ...foto }])); if (!luz) return null;
  let p = vivo ? 0 : 1, espera = .5; const e = { get p() { return p; } };
  const pinta = (t) => luz.pinta({ pa: p, t });
  if (!vivo) { const f = () => pinta(0); img.complete ? f() : img.addEventListener("load", f); ouvir(f); new ResizeObserver(f).observe(tela); return e; }
  let mexeu = true; ouvir(() => { mexeu = true; });
  quandoVisivel(caixa, (t, dt) => {
    if (!tela.classList.contains("pronta")) { pinta(t); return; }
    if ((espera -= dt) > 0) return;
    const n = anda(p, alvo(), dt / rapidez), igual = n === p; p = n;
    if (!igual || mexeu || luz.sujo || (estado.ritmo !== "fixa" && p > 0)) { mexeu = false; pinta(t); }
  });
  return e;
}

// 1. A casa: acende sozinha e obedece ao interruptor.
const casa = fotoSimples("#luz-casa", { foco: [.4, .7], cfg: [1, 1, 1.05] }, () => estado.ligada ? 1 : 0, 2.6);
if (vivo) setTimeout(() => { if (!estado.ligada) import("./estado.js").then((m) => m.mudar({ ligada: true })); }, 1300);
const pTopo = () => casa ? casa.p : 1;
// No computador o fio termina no beiral da casa da foto e recomeça do outro lado do telhado.
function beiral(u, v) {
  const c = $("#luz-casa"), L = c.clientWidth, A = c.clientHeight, e = Math.max(L / 1600, A / 1067), w = 1600 * e, h = 1067 * e;
  return [(L - w) * .4 + u * w, (A - h) * .7 + v * h - 58];
}
const topo = criaFio($("#fio-topo"), { ganchos: (l) => l > 820 ? [[-20, 20], beiral(.408, .186), null, beiral(.642, .222), [l + 20, 10]] : [[-14, 16], [l * .52, 10], [l + 14, 18]], passo: innerWidth > 820 ? 50 : 32, folga: innerWidth > 820 ? 1.06 : 1.03, progresso: pTopo });
if (vivo) setTimeout(topo.vento, 700);

// 2. A mão.
fotoSimples("#luz-mao", { foco: [.5, .5], cfg: [1, 1, .8] }, () => {
  const r = $("#luz-mao").getBoundingClientRect(); return r.top < innerHeight * .55 ? 1 : 0; }, 1.8);

// 3. Os lugares: a rolagem carrega a luz de um ponto ao outro, e uma foto entrega para a próxima.
const parte = (sec) => { const r = sec.getBoundingClientRect(); return limita(-r.top / (r.height - innerHeight)); };
if (vivo) {
  const sec = $(".lugares"), itens = $$("li", sec), tela = $(".cena", sec);
  const cfgs = [{ foco: [.35, .4], cfg: [.5, .9, 1] }, { foco: [.5, .6], cfg: [1, 1, 1], tapa: [.677, .6, .708, .72] }, { foco: [.5, .5], cfg: [1, 1, 1.1] }, { foco: [.5, .35], cfg: [1, 1, 1] }];
  const fotos = itens.map((li, i) => ({ img: $("img", li), ...cfgs[i] }));
  const luz = tenta(() => criaLuz(tela, fotos));
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { fotos.forEach((f) => { f.img.loading = "eager"; }); o.disconnect(); } }, { rootMargin: "1200px" }).observe(sec);
  let antes = -1, mexeu = true, agora = 0; const N = itens.length; ouvir(() => { mexeu = true; });
  let pFio = 0;
  const quadro = (t) => {
    const s = parte(sec) * (N - .001), i = Math.floor(s), q = s - i, u = i === N - 1;
    const troca = u ? 0 : suave(.86, 1, q), vez = troca > .5 ? i + 1 : i;
    if (vez !== agora) { itens[agora].classList.remove("agora"); itens[vez].classList.add("agora"); agora = vez; }
    pFio = troca > 0 ? 1 - troca : suave(.02, .55, q);
    if (!luz || (Math.abs(s - antes) < .0005 && !mexeu && !luz.sujo && estado.ritmo === "fixa")) return;
    if (luz.pinta({ a: i, b: Math.min(N - 1, i + 1), troca, pa: limita((q + .04) / .56), pb: 0, t })) { antes = s; mexeu = false; $(".palco", sec).classList.add("com-cena"); }
  };
  quandoVisivel(sec, quadro);
  criaFio($("#fio-lugares"), { ganchos: (l) => l > 820 ? [[-20, 12], [l * .5, 20], [l + 20, 6]] : [[-14, 8], [l + 14, 14]], passo: innerWidth > 820 ? 52 : 34, folga: 1.05, progresso: () => pFio });
}

// 4. O calendário: o céu da palmeira escurece até dezembro e volta a clarear no Dia de Reis.
if (vivo) {
  const sec = $(".calendario"), itens = $$("li", sec), caixa = $("#luz-palmeira"), foto = { img: $("img", caixa), foco: [.5, .4], encaixa: .74, cfg: [0, 0, .72] };
  const luz = tenta(() => criaLuz($("canvas", caixa), [foto]));
  if (!luz) $("img", caixa).style.opacity = 1;
  let agora = 0, antes = -1, mexeu = true; ouvir(() => { mexeu = true; });
  quandoVisivel(sec, (t) => {
    const s = parte(sec) * 4, vez = Math.min(3, Math.floor(s));
    if (vez !== agora) { itens[agora].classList.remove("agora"); itens[vez].classList.add("agora"); agora = vez; itens.forEach((l, k) => l.classList.toggle("foi", k < vez)); }
    const noite = suave(1.35, 2.1, s) * (1 - suave(2.8, 3.12, s)), acesa = limita((s - 1.2) / .9) * (1 - suave(2.75, 2.95, s));
    if (luz) sec.classList.toggle("escuro", noite > .45);
    if (!luz || (Math.abs(s - antes) < .001 && !mexeu && !luz.sujo && (estado.ritmo === "fixa" || acesa === 0))) return;
    foto.cfg[1] = noite; if (luz.pinta({ pa: acesa, t })) { antes = s; mexeu = false; }
  });
}

// 5. O fio do pedido ganha lâmpadas conforme os metros.
let m = +$("#metros").value;
const fioPedido = criaFio($("#fio-pedido"), { claro: true, cabo: "#0b2230", folga: 1.14, ...medidas(m) });
function medidas(m) {
  const vaos = Math.max(1, Math.round(m / 12));
  return { passo: Math.max(21, 74 - m * .9), ganchos: (l) => Array.from({ length: vaos + 1 }, (_, i) => [-16 + (l + 32) * i / vaos, i === 0 || i === vaos ? 74 : 86]) };
}
addEventListener("metros", (e) => { if (e.detail !== m) { m = e.detail; fioPedido.muda(medidas(m)); } });

// 6. O fim do dia.
fotoSimples("#luz-fim", { foco: [.5, .3], cfg: [1, .55, 1.2] }, () => 1, 2.4);
