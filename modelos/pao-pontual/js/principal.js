import { Parede, letra } from "./parede.js";
import { FORMAS, pinta, massa } from "./pao.js";
import { Letreiro } from "./palheta.js";
import { liga } from "./som.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CALMO = matchMedia("(prefers-reduced-motion: reduce)").matches;
const PAES = {
  frances: ["Pão francês", 1.6, "FRC"], croissant: ["Croissant", 13, "CRS"], baguete: ["Baguete", 14, "BGT"], filao: ["Filão de levain", 32, "FLV"],
  focaccia: ["Focaccia", 24, "FCC"], broa: ["Broa de milho", 19, "BRM"], queijo: ["Pão de queijo", 6.5, "PQJ"],
};
const SAIDAS = $$("tr[data-saida]").map((tr) => { const [h, m] = tr.dataset.saida.split(":").map(Number); return { tr, hora: tr.dataset.saida, min: h * 60 + m, pao: tr.dataset.pao, portao: $(".portao", tr).textContent }; });
const colunas = () => (innerWidth <= 640 ? 32 : innerWidth < 1100 ? 52 : 72);
const minutos = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const proxima = () => { const m = minutos(), s = SAIDAS.find((x) => x.min >= m); return s ? { ...s, falta: s.min - m } : { ...SAIDAS[0], falta: SAIDAS[0].min + 1440 - m, amanha: true }; };
const quanto = (f) => (f === 0 ? "saindo agora" : f < 60 ? `faltam ${f} min` : `faltam ${Math.floor(f / 60)} h${f % 60 ? ` e ${f % 60} min` : ""}`);

/* ---------- letreiros ---------- */
const titulos = $$(".titulo > span").map((e) => new Letreiro(e));
for (const s of SAIDAS) {
  s.lh = new Letreiro($(".hora", s.tr), { casas: 5 }); s.ln = new Letreiro($("th", s.tr), { casas: 15 }); s.ls = new Letreiro($(".situacao", s.tr), { casas: 12 }); s.lh.leve = s.ln.leve = s.ls.leve = true;
}
const lHora = new Letreiro($("#hora-preparo")), codigos = $$(".cod").map((e) => new Letreiro(e));
function situacao(s, m) {
  const f = s.min - m;
  if (f < -40) return ["foi", "Partiu"]; if (f <= 0) return ["agora", "Saindo agora"]; if (f <= 35) return ["forno", "No forno"]; if (f <= 180) return ["cresce", "Crescendo"]; return ["hora", "No horário"];
}
function relogio() {
  const m = minutos(), p = proxima();
  $("#relogio").textContent = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  $("#prox-hora").textContent = p.hora; $("#prox-pao").textContent = PAES[p.pao][0]; $("#prox-falta").textContent = `Portão ${p.portao}, ${p.amanha ? "amanhã, " : ""}${quanto(p.falta)}`;
  const virou = m > SAIDAS.at(-1).min + 40; $(".cabeca span").textContent = $("caption").textContent = virou ? "Fornadas de amanhã" : "Fornadas de hoje"; // à noite o painel já mostra o dia seguinte
  for (const s of SAIDAS) { const [e, t] = situacao(s, virou ? m - 1440 : m); s.tr.dataset.estado = e; s.ls.escreve(t); $(".acao span", s.tr).textContent = e === "foi" ? "Amanhã" : "Reservar"; }
}
relogio(); setInterval(relogio, 5000);
// o painel inteiro bate quando entra na tela
if (!CALMO) {
  new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); SAIDAS.forEach((s, i) => setTimeout(() => { for (const l of [s.lh, s.ln, s.ls]) l.escreve(l.dito.textContent, { tudo: true, voltas: 2, demora: 16 }); }, i * 70)); }, { threshold: 0.25 }).observe($(".quadro"));
  titulos.slice(0, 3).forEach((t, i) => setTimeout(() => t.escreve(t.dito.textContent, { tudo: true, voltas: 5, demora: 45 }), 250 + i * 260));
}

/* ---------- parede da abertura ---------- */
const HORARIOS = SAIDAS.map((s) => `${s.hora} ${PAES[s.pao][0].toUpperCase()}`).join(" · ") + " · ";
function grade(cols, lins, desloca = 0) { // o fundo é o horário do dia inteiro, apagado, linha por linha
  const f = new Uint8Array(cols * lins); for (let j = 0; j < lins; j++) for (let i = 0; i < cols; i++) f[j * cols + i] = letra(HORARIOS[(i + j * 23 + desloca) % HORARIOS.length]); return f;
}
const visivel = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && !document.hidden; };

const abre = new Parede($("#parede-abertura"), { calmo: CALMO });
const VITRINE = [proxima().pao, ...["filao", "croissant", "baguete", "focaccia", "broa", "queijo", "frances"].filter((p) => p !== proxima().pao)];
let iv = 0, giro = 0.5, letras;
function quadroAbertura(primeiro) {
  const { cols, lins } = abre, estreito = cols === 32, alvo = letras.slice(), h1 = lins;
  pinta(alvo, cols, lins, FORMAS[VITRINE[iv]], { giro, tomba: -0.16, cx: estreito ? 16 : cols === 52 ? 34 : 52.5, cy: estreito ? h1 * 0.63 : cols === 52 ? h1 * 0.74 : h1 * 0.5, raio: estreito ? 10.5 : cols === 52 ? 13 : 15.5, dentro: abre.fim });
  abre.mostra(alvo, primeiro === true ? (i, j) => i * 9 + j * 14 + Math.random() * 240 : null, primeiro === true ? 5 : 1);
}

/* ---------- parede do preparo ---------- */
const prep = new Parede($("#parede-preparo"), { calmo: CALMO, passo: 95 }), etapas = $$(".etapa"), BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const CEUS = [[17, 18, 16], [23, 22, 19], [25, 25, 24], [21, 21, 20, 19, 18], [27, 26, 28]], MINUTOS = [1080, 1170, 1320, 1985, 2040];
function ceu(k, i, j, cols, lins) {
  const c = CEUS[k], v = (j / lins) * (c.length - 1), b = (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16, q = Math.min(c.length - 1, Math.floor(v) + (v % 1 > b ? 1 : 0));
  if (k === 2 && (i * 37 + j * 101 + ((i * j) % 17) * 13) % 89 === 0) return 10; // estrelas
  if (k === 4) { const x = i - cols * 0.86, y = (j - lins * 0.2) * 1.3; if (x * x + y * y < (cols * 0.065 + 1.5) ** 2) return 16; }
  if (k === 0) { const x = i - cols * 0.8, y = (j - lins * 0.62) * 1.3, r = cols * 0.17 + 3; if (x * x + y * y < r * r) return 16; }
  return c[q];
}
let tAgora = -1, gPrep = 0.4;
function progresso() { // 0 a 4, medido pelo centro de cada cartão
  const meio = innerHeight * 0.62, y = etapas.map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; });
  if (y[0] >= meio) return 0; for (let k = 0; k < 4; k++) if (y[k + 1] >= meio) return k + (meio - y[k]) / (y[k + 1] - y[k]); return 4;
}
const degrau = (t) => { const k = Math.floor(t), f = t - k; return k + Math.min(1, Math.max(0, (f - 0.18) / 0.64)); };
function quadroPreparo(forca) {
  const bruto = progresso(), t = CALMO ? Math.round(bruto) : degrau(bruto), { cols, lins } = prep, k = Math.min(3, Math.floor(t)), f = t - k, alvo = new Uint8Array(cols * lins), estreito = cols === 32;
  if (!forca && CALMO && t === tAgora) return; tAgora = t;
  for (let j = 0; j < lins; j++) for (let i = 0; i < cols; i++) { const ordem = (i / cols) * 0.72 + (BAYER[(j & 3) * 4 + (i & 3)] / 16) * 0.26 + 0.01; alvo[j * cols + i] = ceu(f > ordem ? k + 1 : k, i, j, cols, lins); }
  pinta(alvo, cols, lins, massa(t), { giro: CALMO ? 0.45 : gPrep, tomba: -0.1, cx: estreito ? 16 : cols === 52 ? 37 : 51, cy: estreito ? lins * 0.31 : lins * 0.41, raio: estreito ? 10 : cols === 52 ? 10.5 : 15, dentro: prep.fim });
  prep.mostra(alvo);
  const m = Math.round((MINUTOS[k] + (MINUTOS[k + 1] - MINUTOS[k]) * f) / 5) * 5 % 1440; lHora.escreve(String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"), { voltas: 0, demora: 0 });
}

/* ---------- bilhete ---------- */
const jan = new Parede($("#janela"), { calmo: CALMO }), dinheiro = (v) => "R$ " + v.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "."); let qtd = 1, gJan = 0.5;
const escolhido = () => $("input[name=pao]:checked").value;
function quadroJanela() { const { cols, lins } = jan, alvo = new Uint8Array(cols * lins).fill(0); for (let n = 0; n < alvo.length; n++) alvo[n] = ceu(4, n % cols, (n / cols) | 0, cols, lins); pinta(alvo, cols, lins, FORMAS[escolhido()], { giro: gJan, tomba: -0.12, cx: cols * 0.46, cy: lins * 0.53, raio: cols * 0.215, dentro: jan.fim }); jan.mostra(alvo); }
function horas(preferida) {
  const ss = SAIDAS.filter((s) => s.pao === escolhido()), qual = ss.find((s) => s.hora === preferida) || ss.find((s) => s.min >= minutos() - 40) || ss[0];
  $("#horas").replaceChildren(...ss.map((s) => { const l = document.createElement("label"), i = document.createElement("input"), t = document.createElement("span"); i.type = "radio"; i.name = "hora"; i.value = s.hora; i.checked = s === qual; t.textContent = s.hora; l.append(i, t); return l; }));
}
function bilhete() {
  const p = escolhido(), h = $("input[name=hora]:checked").value, s = SAIDAS.find((x) => x.hora === h && x.pao === p), [nome, preco, cod] = PAES[p];
  $("#b-pao").textContent = nome; $("#b-hora").textContent = h; $("#b-portao").textContent = s.portao; $("#b-q").textContent = $("#quantos").textContent = qtd; $("#b-total").textContent = dinheiro(preco * qtd); $("#menos").disabled = qtd < 2;
  codigos[0].escreve(cod); $("#b-dica").textContent = `Portão ${s.portao} aberto por 2 horas depois da fornada${s.min < minutos() - 40 ? ". A de hoje já saiu, esta vale para amanhã." : "."}`;
  $("#emitir").href = "https://wa.me/5561992495005?text=" + encodeURIComponent(`Quero um site no estilo do Pão Pontual. No modelo, emiti um bilhete: ${qtd} x ${nome}, fornada das ${h}.`);
  let x = 7; for (const c of cod + h + qtd) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  $(".barras").replaceChildren(...Array.from({ length: 46 }, () => { const i = document.createElement("i"); x = (x * 1103515245 + 12345) >>> 0; i.style.flex = `${1 + ((x >>> 16) % 4)} 0 0`; i.style.marginRight = `${2 + ((x >>> 20) % 3)}px`; return i; }));
  quadroJanela();
}
// a cada escolha a impressora solta um canhoto novo
function imprime() { bilhete(); if (!CALMO) $(".canhoto").animate([{ transform: "translateY(-46%)" }, { transform: "translateY(-30%)", offset: 0.25 }, { transform: "translateY(-14%)", offset: 0.6 }, { transform: "none" }], { duration: 420, easing: "steps(9)" }); }
$(".opcoes").addEventListener("change", () => { horas(); imprime(); }); $("#horas").addEventListener("change", imprime);
$("#menos").addEventListener("click", () => { qtd = Math.max(1, qtd - 1); imprime(); }); $("#soma").addEventListener("click", () => { qtd = Math.min(40, qtd + 1); imprime(); });
for (const b of $$("[data-reserva]")) b.addEventListener("click", () => { $(`input[name=pao][value=${b.dataset.pao}]`).checked = true; horas(b.dataset.reserva); imprime(); $("#bilhete").scrollIntoView(); $("input[name=hora]:checked").focus({ preventScroll: true }); });

/* ---------- fim: o pão levanta voo ---------- */
const fim = new Parede($("#parede-fim"), { calmo: CALMO }); let tFim = 0;
function quadroFim() {
  const { cols, lins } = fim, alvo = new Uint8Array(cols * lins), estreito = cols === 32, v = CALMO ? 0 : tFim;
  for (let j = 0; j < lins; j++) for (let i = 0; i < cols; i++) {
    const n = j * cols + i, b = (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16, y = j / lins * 2.6; alvo[n] = [27, 26, 28, 28][Math.min(3, Math.floor(y) + (y % 1 > b ? 1 : 0))];
    const x = i + Math.floor(v * 7), nu = Math.sin(x * 0.19 + Math.floor(j / 7) * 2.4) + Math.sin(x * 0.071 + Math.floor(j / 7)) - Math.abs((j % 7) - 3) * 0.42; if (nu > 0.75) alvo[n] = 28;
  }
  pinta(alvo, cols, lins, FORMAS.aviao, { giro: -0.62 + Math.sin(v * 0.6) * 0.16, inclina: 0.5 + Math.sin(v * 0.45) * 0.1, tomba: 0.2 + Math.sin(v * 0.8) * 0.07, cx: cols * (estreito ? 0.5 : 0.52), cy: lins * (estreito ? 0.27 : 0.4) + Math.sin(v * 0.9) * 0.8, raio: estreito ? 10.5 : cols * 0.21, dentro: fim.fim });
  fim.mostra(alvo);
}

/* ---------- esteira ---------- */
const est = $(".esteira"), fita = $("ul", est), borracha = $(".borracha"); let pos = 0, larg = 1, solta = 1, vel = 1;
if (!CALMO) {
  $("#bagagem").classList.add("anda"); let x0 = null;
  est.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") solta = 0; }); est.addEventListener("pointerleave", () => { solta = 1; x0 = null; });
  est.style.touchAction = "pan-y"; est.addEventListener("pointerdown", (e) => { x0 = e.clientX; solta = 0; }); est.addEventListener("pointermove", (e) => { if (x0 === null) return; pos += x0 - e.clientX; x0 = e.clientX; });
  for (const f of ["pointerup", "pointercancel"]) est.addEventListener(f, (e) => { x0 = null; if (e.pointerType !== "mouse") solta = 1; });
}

/* ---------- medidas e compasso ---------- */
let largAntes = 0;
function mede() {
  const c = colunas(), W = document.documentElement.clientWidth; if (W === largAntes && innerWidth <= 640) return; largAntes = W;
  document.documentElement.style.setProperty("--cw", W / c + "px"); document.documentElement.style.setProperty("--ch", (W / c) * 1.3 + "px");
  for (const p of [abre, prep, fim]) { const r = p.tela.getBoundingClientRect(); p.mede(c, r.width, r.height); }
  const r = $("#janela").getBoundingClientRect(); jan.mede(44, r.width, r.height); letras = grade(abre.cols, abre.lins);
  larg = fita.scrollWidth / 2; quadroAbertura(true); quadroPreparo(true); quadroFim(); horas($("input[name=hora]:checked")?.value); bilhete();
}
$(`input[name=pao][value=${proxima().pao}]`).checked = true; // o bilhete já abre na próxima fornada
mede(); let esperaMede; addEventListener("resize", () => { clearTimeout(esperaMede); esperaMede = setTimeout(mede, 180); });
document.fonts?.ready.then(() => { for (const p of [abre]) { p.molde(); for (let n = 0; n < p.agora.length; n++) p.casa(n, 1); } larg = fita.scrollWidth / (CALMO ? 1 : 2); });

if (CALMO) addEventListener("scroll", () => quadroPreparo(), { passive: true });
else {
  let ultimo = 0, antes = performance.now(), nasceu = antes, troca = antes + 7500, topo = innerHeight, k = 0;
  const bate = (t) => {
    requestAnimationFrame(bate); const dt = Math.min(60, t - antes); antes = t;
    if (visivel(est)) { vel += (solta - vel) * 0.06; pos = (pos + dt * 0.045 * vel + larg) % larg; fita.style.transform = `translate3d(${-pos}px,0,0)`; borracha.style.setProperty("--anda", -pos + "px"); }
    if (t - ultimo < 130) return; ultimo = t; k++;
    if (visivel(abre.tela) && t - nasceu > 2300) { giro += 0.055; if (t > troca) { iv = (iv + 1) % VITRINE.length; troca = t + 6500; } quadroAbertura(); }
    if (visivel(prep.tela)) { gPrep += 0.03; quadroPreparo(); }
    if (visivel(jan.tela)) { gJan += 0.05; quadroJanela(); }
    if (visivel(fim.tela)) { tFim += 0.13; quadroFim(); }
  };
  requestAnimationFrame(bate);
}

/* ---------- som e menu ---------- */
const som = $(".barulho"); if (!CALMO && (window.AudioContext || window.webkitAudioContext)) som.hidden = false;
som.addEventListener("click", () => { const v = som.getAttribute("aria-pressed") !== "true"; som.setAttribute("aria-pressed", v); som.textContent = v ? "Desligar o barulho" : "Ligar o barulho do painel"; liga(v); });
const menu = $(".menu"); menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.open = false; });
