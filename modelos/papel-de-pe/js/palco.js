// Palco 3D: um cartão por ocasião. Cada camada gira em volta da própria base com o mesmo ângulo da capa (dobra paralela).
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";
import { cenaDe, LARGURA, PAGINA } from "./cenas.js";
import { caminho, roda, elip } from "./formas.js";

const ESP = 0.02, grau = Math.PI / 180;
const preso = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const macio = (t) => { t = preso(t); return t * t * (3 - 2 * t); };

function risca(alvo, cmds) {
  for (const c of cmds) {
    if (c[0] === "M") alvo.moveTo(c[1], c[2]); else if (c[0] === "L") alvo.lineTo(c[1], c[2]);
    else if (c[0] === "Q") alvo.quadraticCurveTo(c[1], c[2], c[3], c[4]); else if (c[0] === "C") alvo.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]);
    else alvo.closePath();
  }
  return alvo;
}
function espessa(item) {
  const s = risca(new THREE.Shape(), item.forma); s.holes = item.furos.map((f) => risca(new THREE.Path(), f));
  const g = new THREE.ExtrudeGeometry(s, { depth: ESP, bevelEnabled: false, curveSegments: 7 });
  g.translate(0, 0, item.n * 0.03); return g;
}
function junta(gs) {
  const o = new THREE.BufferGeometry();
  for (const [nome, t] of [["position", 3], ["normal", 3], ["uv", 2]]) {
    const tudo = new Float32Array(gs.reduce((a, g) => a + g.attributes[nome].array.length, 0)); let p = 0;
    for (const g of gs) { tudo.set(g.attributes[nome].array, p); p += g.attributes[nome].array.length; }
    o.setAttribute(nome, new THREE.BufferAttribute(tudo, t));
  }
  gs.forEach((g) => g.dispose()); return o;
}
// fibra do papel, desenhada na hora
function fibra() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const a = Math.random() * 6.3, l = 2 + Math.random() * 7, px = Math.random() * 256, py = Math.random() * 256; x.strokeStyle = Math.random() < 0.6 ? "rgba(90,60,70,.055)" : "rgba(255,255,255,.5)"; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(0.8, 0.8); return t;
}
function capa(cena) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 732; const x = c.getContext("2d"), k = cena.cores;
  x.fillStyle = k.fundo; x.fillRect(0, 0, 1024, 732); x.save(); x.translate(512, 366); x.scale(244, 244);
  const pinta = (f, cor) => { x.fillStyle = cor; x.fill(new Path2D(caminho(f))); };
  roda(0, 0, 1.02, 1.36, 0.1, 26).forEach((f, i) => pinta(f, i % 2 ? k.b : k.d)); roda(0, 0, 1.5, 1.95, 0.1, 26, 0.12).forEach((f) => pinta(f, k.a)); pinta(elip(0, 0, 0.94), k.detalhe);
  x.restore(); x.fillStyle = "#2a1433"; x.textAlign = "center"; x.textBaseline = "middle";
  const ps = cena.capa.split(" "), linhas = ps.length > 2 ? [ps.slice(0, -1).join(" "), ps.at(-1)] : ps;
  const tam = Math.min(150, 560 / Math.max(...linhas.map((l) => l.length)) * 1.55); x.font = `900 ${tam}px "Londrina Solid", Impact, sans-serif`;
  linhas.forEach((l, i) => x.fillText(l, 512, 372 + (i - (linhas.length - 1) / 2) * tam * 0.92, 400));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function montaCartao(cena, papel) {
  const grupo = new THREE.Group(), mats = {}, giram = [], tiras = [];
  const mat = (cor) => (mats[cor] ??= new THREE.MeshLambertMaterial({ color: cena.cores[cor] || cor, map: papel }));
  const malha = (g, m, pai) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  const pilha = (itens, pai) => { const por = {}; itens.forEach((i) => (por[i.cor] ??= []).push(espessa(i))); for (const c in por) malha(junta(por[c]), mat(c), pai); };
  malha(new THREE.BoxGeometry(LARGURA, 0.03, PAGINA), mat("chao"), grupo).position.set(0, -0.015, PAGINA / 2);
  const tampa = new THREE.Group(); grupo.add(tampa);
  malha(new THREE.BoxGeometry(LARGURA, PAGINA, 0.03), mat("fundo"), tampa).position.set(0, PAGINA / 2, -0.015);
  const rosto = malha(new THREE.PlaneGeometry(LARGURA, PAGINA), new THREE.MeshLambertMaterial({ map: capa(cena) }), tampa); rosto.position.set(0, PAGINA / 2, -0.034); rosto.rotation.x = Math.PI; rosto.castShadow = false;
  const tras = new THREE.Group(); tras.position.z = 0.012; tampa.add(tras); pilha(cena.tras, tras);
  let antes = 0;
  for (const c of cena.camadas) {
    const g = new THREE.Group(); g.position.z = c.d; grupo.add(g); pilha(c.itens, g); giram.push(g);
    for (const [x, h] of c.tiras) { const l = c.d - antes, t = malha(new THREE.BoxGeometry(0.2, 0.014, l), mat(c.itens[0].cor), grupo); t.position.x = x; tiras.push({ t, h, z: antes + l / 2 }); }
    antes = c.d;
  }
  let ultimo = null;
  return { grupo, abre(ab, vento = 0) {
    const chave = ab.toFixed(4) + vento.toFixed(3); if (chave === ultimo) return; ultimo = chave;
    const a = (1 - ab) * 86.5 * grau; tampa.rotation.x = a;
    giram.forEach((g, i) => { g.rotation.x = preso(a + vento * (i + 1) * 0.05, -0.12, 1.55); });
    for (const { t, h, z } of tiras) { t.position.y = h * Math.cos(a); t.position.z = z + h * Math.sin(a); }
  } };
}

export async function ligar({ aoFalhar, aoPronto }) {
  const palco = document.querySelector(".palco"), tela = palco.querySelector("canvas"), passos = [...palco.querySelectorAll(".passo")], puxar = document.getElementById("puxar");
  const pequeno = matchMedia("(max-width:900px)");
  let render;
  try { render = new THREE.WebGLRenderer({ canvas: tela, alpha: true, antialias: true, powerPreference: "low-power" }); } catch { return aoFalhar(); }
  tela.addEventListener("webglcontextlost", (e) => { e.preventDefault(); morto = true; aoFalhar(); });
  await Promise.race([document.fonts.load('900 80px "Londrina Solid"', "Téo"), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
  let morto = false, densidade = Math.min(devicePixelRatio || 1, 1.5), W = 0, H = 0;
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap;
  const mundo = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 60);
  const ceu = new THREE.HemisphereLight("#ffffff", "#ffdccf", 2.15), sol = new THREE.DirectionalLight("#fff6e6", 1.75);
  sol.position.set(-3.4, 6.2, 8.4); sol.target.position.set(0, 0.9, 1.2); sol.castShadow = true; sol.shadow.mapSize.setScalar(pequeno.matches ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -3.4, right: 3.4, top: 3.2, bottom: -3.2, near: 3, far: 18 }); sol.shadow.radius = 4; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.012;
  mundo.add(ceu, sol, sol.target);
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: "#2a1433", opacity: 0.27 })); mesa.rotation.x = -Math.PI / 2; mesa.position.y = -0.032; mesa.receiveShadow = true; mundo.add(mesa);
  const papel = fibra();
  const estados = passos.map((el, i) => ({ el, lado: el.hasAttribute("data-lado"), cena: el.dataset.cena, cartao: null, ab: i ? 0 : 1, x: i ? 9 : 0, vel: 0 }));
  const cartaoDe = (e) => { if (!e.cartao) { e.cartao = montaCartao(cenaDe(e.cena), papel); e.cartao.grupo.visible = false; mundo.add(e.cartao.grupo); } return e.cartao; };
  cartaoDe(estados[0]);

  let visivel = true, rodando = false, antesT = 0, inicio = 0, mao = null, px = 0, py = 0, pxS = 0, pyS = 0, az = 0, el = 0.4, primeira = true, lentos = 0, contados = 0, topoPalco = 0, marcos = [];
  function mede() {
    const r = tela.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); if (!W || !H) return;
    render.setPixelRatio(densidade); render.setSize(W, H, false); cam.aspect = W / H;
    topoPalco = palco.getBoundingClientRect().top + scrollY; marcos = passos.map((p) => [p.offsetTop + passos[0].parentElement.offsetTop, p.offsetHeight]);
  }
  function alvo(i) { // abertura e posição pela rolagem, em alturas de tela
    const s = (scrollY - topoPalco - marcos[i][0]) / H, L = marcos[i][1] / H, ultimo = i === passos.length - 1;
    const entra = i ? macio((s + 0.5) / 0.3) : 1, abre = i ? macio((s + 0.27) / 0.36) : 1;
    const fecha = ultimo ? 0 : macio((s - (L - 0.82)) / 0.34), sai = ultimo ? 0 : macio((s - (L - 0.5)) / 0.3);
    return { ab: Math.min(abre, 1 - fecha), x: (1 - entra) * 9 - sai * 9 };
  }
  function camera(ab, lado, t) {
    const cel = pequeno.matches, f = cam.fov * grau;
    const fw = cel ? 0.94 : 0.54, baixo = cel && H < 700, fh = baixo ? 0.36 : cel ? 0.5 : 0.8;
    const d = Math.max((lado ? 5.0 : 5.1) / (2 * Math.tan(f / 2) * cam.aspect * fw), 4.35 / (2 * Math.tan(f / 2) * fh));
    const vai = visivelHero ? Math.sin(t * 0.0005) * 0.1 : 0;
    const azA = (lado ? -1.13 : cel ? -0.2 : -0.3) + vai + pxS * 0.16, elA = (lado ? 0.24 : 0.36) + (1 - ab) * 0.5 - pyS * 0.07;
    az += (azA - az) * suave; el += (elA - el) * suave;
    const y = 0.35 + ab * 0.85, D = d + 1.2;
    cam.position.set(Math.sin(az) * Math.cos(el) * D, y + Math.sin(el) * D, 1.2 + Math.cos(az) * Math.cos(el) * D); cam.lookAt(0, y, 1.2);
    const cx = cel ? 0.5 : 0.715, cy = baixo ? 0.76 : cel ? 0.69 : 0.53; cam.setViewOffset(W, H, (0.5 - cx) * W, (0.5 - cy) * H, W, H);
    return Math.abs(azA - az) + Math.abs(elA - el);
  }
  let suave = 1, visivelHero = true;
  function quadro(t) {
    rodando = false; if (morto || !visivel || document.hidden || !W) return;
    if (!inicio) inicio = t;
    const dt = Math.min(100, t - antesT || 16);
    if (visivelHero && !primeira && dt < 26 && mexe === 0) { pede(); return; } // só balançando: metade dos quadros basta
    antesT = t; suave = primeira ? 1 : 1 - Math.exp(-dt / 130);
    let resto = 0, principal = estados[0], menor = 99;
    visivelHero = scrollY - topoPalco < marcos[0][1] * 0.5;
    estados.forEach((e, i) => {
      const a = alvo(i);
      if (i === 0 && visivelHero) {
        if (mao !== null) a.ab = Math.min(a.ab, mao);
        else { const c = ((t - inicio) % 11000) / 1000; a.ab *= 1 - 0.62 * macio((c - 1.1) / 1.1) * (1 - macio((c - 2.35) / 0.75)) - 0.025 * (0.5 + 0.5 * Math.sin(t * 0.0012)); }
      }
      const ax = a.x - e.x; e.x += ax * suave; if (Math.abs(ax) < 0.002) e.x = a.x;
      const forca = (a.ab - e.ab) * 0.00011 * dt; e.vel = (e.vel + forca) * Math.exp(-dt * 0.0125); const era = e.ab; // mola: a capa passa um pouco do ponto e volta
      e.ab = primeira ? a.ab : preso(e.ab + e.vel * dt, 0, 1.035); if (Math.abs(a.ab - e.ab) < 0.0006 && Math.abs(e.vel) < 0.00001) { e.ab = a.ab; e.vel = 0; }
      const perto = Math.abs(e.x) < 8.6; if (perto || Math.abs(a.x) < 8.9) cartaoDe(e);
      if (e.cartao) { e.cartao.grupo.visible = perto; if (perto) { e.cartao.grupo.position.x = e.x; e.cartao.abre(e.ab, preso(-(e.ab - era) / dt * 90, -1, 1)); } }
      if (Math.abs(e.x) < menor) { menor = Math.abs(e.x); principal = e; }
      resto += Math.abs(a.ab - e.ab) + Math.abs(a.x - e.x) * 0.3 + Math.abs(e.vel) * 50;
    });
    pxS += (px - pxS) * suave; pyS += (py - pyS) * suave;
    resto += camera(preso(principal.ab), principal.lado, t) + Math.abs(px - pxS) + Math.abs(py - pyS);
    mesa.material.opacity += ((principal.lado ? 0.07 : 0.27) - mesa.material.opacity) * suave;
    cam.updateProjectionMatrix(); mexe = resto > 0.004 ? 1 : 0;
    const t0 = performance.now(); render.render(mundo, cam);
    if (primeira) { primeira = false; aoPronto(); }
    // máquina lenta: baixa a definição aos poucos
    if (++contados > 6) { const gasto = Math.max(performance.now() - t0, dt < 100 ? dt : 60); lentos = gasto > 42 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 9 && densidade > 0.7) { densidade = Math.max(0.7, densidade * 0.8); lentos = 0; mede(); } }
    if (mexe || visivelHero) pede();
  }
  let mexe = 1;
  function pede() { if (!rodando && !morto) { rodando = true; requestAnimationFrame(quadro); } }
  addEventListener("scroll", pede, { passive: true }); addEventListener("resize", () => { mede(); pede(); }); document.addEventListener("visibilitychange", pede);
  if (matchMedia("(hover:hover)").matches) palco.addEventListener("pointermove", (e) => { px = e.clientX / W * 2 - 1; py = e.clientY / H * 2 - 1; pede(); }, { passive: true });
  puxar.addEventListener("input", () => { mao = puxar.value / 100; pede(); });
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; pede(); }).observe(palco);
  new ResizeObserver(() => { mede(); pede(); }).observe(palco);
  mede(); pede();
  // os outros cartões são montados com calma, um por vez, para não travar a rolagem
  const ocioso = window.requestIdleCallback || ((f) => setTimeout(f, 300)); let k = 1;
  const adianta = () => { if (morto || k >= estados.length) return; cartaoDe(estados[k++]); ocioso(adianta); }; setTimeout(() => ocioso(adianta), 1200);
}
