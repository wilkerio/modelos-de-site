// A parede 3D. Uma malha fixa de azulejos; o que muda é quais estão assentados, quantos quartos de volta
// cada um deu e de onde a câmera olha. Tudo sai da posição da rolagem, então subir a página desfaz a história.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";
import { PECAS, CORES, ARRANJOS, sorte } from "./pecas.js";

const COL = 11, LIN = 7, JUNTA = .03, QUARTO = Math.PI / 2;
const lim = (x) => Math.min(1, Math.max(0, x));
const suave = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
// giro com um tranco no fim, como peça que encaixa
const encaixe = (t) => { const s = 1.4, u = t - 1; return u * u * ((s + 1) * u + s) + 1; };

function textura(cor) {
  const cv = document.createElement("canvas"), n = 512; cv.width = cv.height = n;
  const x = cv.getContext("2d"), tinta = CORES[cor];
  x.fillStyle = tinta.f; x.fillRect(0, 0, n, n);
  x.save(); x.scale(n / 100, n / 100);
  for (const [p, d] of PECAS.mare.camadas) { x.fillStyle = tinta[p]; x.fill(new Path2D(d)); }
  x.restore();
  // esmalte pintado à mão: pequenas manchas de densidade
  for (let i = 0; i < 46; i++) {
    const px = sorte(i, 1) * n, py = sorte(i, 2) * n, r = 40 + sorte(i, 3) * 130, g = x.createRadialGradient(px, py, 0, px, py, r);
    const c = i % 2 ? "255,255,255" : "8,20,90"; g.addColorStop(0, `rgba(${c},.05)`); g.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = g; x.fillRect(0, 0, n, n);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function peca3d() {
  const l = (1 - JUNTA) / 2 - .02, r = .012, f = new THREE.Shape();
  f.moveTo(-l + r, -l); f.lineTo(l - r, -l); f.quadraticCurveTo(l, -l, l, -l + r); f.lineTo(l, l - r); f.quadraticCurveTo(l, l, l - r, l);
  f.lineTo(-l + r, l); f.quadraticCurveTo(-l, l, -l, l - r); f.lineTo(-l, -l + r); f.quadraticCurveTo(-l, -l, -l + r, -l);
  const g = new THREE.ExtrudeGeometry(f, { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3, curveSegments: 3 });
  g.translate(0, 0, .02);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (1 - JUNTA) + .5, p.getY(i) / (1 - JUNTA) + .5);
  return g;
}

// ateliê com janela alta: é ela que aparece refletida no esmalte
function luzDeJanela(render) {
  const s = new THREE.Scene(); s.background = new THREE.Color(.26, .29, .36);
  const luz = (x, y, z, w, h, f) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(f, f, f * 1.03), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) luz(-4.1 + i * .62, .5 + j * .74, 7, .5, .62, 4.2);
  luz(7, 1, 3, 3, 7, 1.6); luz(0, -7, 2, 12, 4, .35);
  const pm = new THREE.PMREMGenerator(render), t = pm.fromScene(s, .015).texture; pm.dispose(); return t;
}

export function ligar() {
  const palco = document.querySelector(".palco"), tela = document.getElementById("parede");
  const render = new THREE.WebGLRenderer({ canvas: tela, alpha: true, antialias: true, powerPreference: "high-performance" });
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap;
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1;
  const cena = new THREE.Scene(), grupo = new THREE.Group(), cam = new THREE.PerspectiveCamera(30, 1, .1, 200);
  cena.add(grupo); cena.environment = luzDeJanela(render); cena.environmentIntensity = .8;
  const sol = new THREE.DirectionalLight("#fff6e6", 2.1), alvo = sol.target;
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -.0006;
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 40 });
  cena.add(sol, alvo);
  const reboco = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: "#0b1a5c", opacity: .34 }));
  reboco.receiveShadow = true; grupo.add(reboco);

  // ---------- azulejos ----------
  const az = [];
  for (let r = -LIN; r <= LIN; r++) for (let c = -COL; c <= COL; c++) {
    const s = sorte(c, r), s2 = sorte(c + 40, r - 9);
    const roda = (c === 0 || c === 1) && (r === 0 || r === 1), destaque = (c === -1 && r === 1) || (c === 3 && r === -1);
    const tipo = destaque ? 2 : roda ? 0 : s < .15 ? 1 : s > .975 ? 2 : 0;
    az.push({ c, r, s, s2, tipo, chave: c === 0 && r === 0, giros: 0, base: 0, voltas: [], tx: (s - .5) * .028, ty: (s2 - .5) * .028 });
  }
  const mapa = new Map(az.map((a) => [a.c + "," + a.r, a]));
  const geo = peca3d(), borda = (cor) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 });
  const malhas = ["cobalto", "inverso", "ipe"].map((cor, t) => {
    const lista = az.filter((a) => a.tipo === t);
    const face = new THREE.MeshPhysicalMaterial({ map: textura(cor), roughness: .5, clearcoat: 1, clearcoatRoughness: .02 });
    const m = new THREE.InstancedMesh(geo, [face, borda(CORES[cor].f)], lista.length);
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; grupo.add(m);
    lista.forEach((a, i) => { a.malha = m; a.i = i; }); return m;
  });

  // ---------- medidas da tela ----------
  let folego = 0, sujo = true, W = 1, H = 1, alto = 1, estreito = false, quadros = [];
  function medir() {
    W = tela.clientWidth; H = tela.clientHeight; alto = innerHeight; estreito = W <= 860;
    sujo = true; render.setPixelRatio(Math.max(.8, Math.min(devicePixelRatio || 1, 1.5) * [1, .75, .55][folego])); render.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    // cada quadro: ponto da parede (x,y), tamanho da peça em px e onde esse ponto cai na tela
    const P = Math.max(W / 8.6, H / 6), baixo = document.querySelector(".abertura .botao").getBoundingClientRect().bottom + scrollY;
    const pc = estreito ? Math.min(W / 3.1, 190) : P;
    quadros = estreito ? [
      { s: 0, x: 0, y: 0, px: pc, sx: .5 * W, sy: Math.min(baixo + 28 + pc * .5, H - pc * .6), rx: -.1, ry: -.1 },
      { s: .95, x: 0, y: 0, px: Math.min(W * .7, H * .38), sx: .5 * W, sy: .34 * H, rx: .0, ry: -.22 },
      { s: 1.9, x: .5, y: -.5, px: Math.min(W * .41, H * .23), sx: .5 * W, sy: .33 * H, rx: 0, ry: 0 },
      { s: 2.85, x: .5, y: -.5, px: Math.min(W * .225, H * .13), sx: .5 * W, sy: .32 * H, rx: 0, ry: 0 },
      { s: 3.8, x: .5, y: -.5, px: W / 4.4, sx: .5 * W, sy: .4 * H, rx: 0, ry: 0 },
    ] : [
      { s: 0, x: 0, y: 0, px: P, sx: .665 * W, sy: .5 * H, rx: -.03, ry: -.2 },
      { s: .95, x: 0, y: 0, px: Math.min(H * .56, W * .34), sx: .72 * W, sy: .5 * H, rx: .06, ry: -.34 },
      { s: 1.9, x: .5, y: -.5, px: Math.min(H * .36, W * .21), sx: .73 * W, sy: .5 * H, rx: 0, ry: -.12 },
      { s: 2.85, x: .5, y: -.5, px: Math.min(H * .205, W * .118), sx: .73 * W, sy: .5 * H, rx: 0, ry: 0 },
      { s: 3.8, x: .5, y: -.5, px: Math.max(H * .165, W / 11), sx: .5 * W, sy: .5 * H, rx: 0, ry: 0 },
    ];
    for (const a of az) a.naAbertura = estreito ? a.r >= (a.c === -1 ? 1 : 0) : a.c >= -1 + [1, 0, 1, 2, 0, 1, 0][((a.r + 3) % 7 + 7) % 7];
    sujo = true;
  }

  // ---------- giros ----------
  const mascaras = [() => true, (c, r) => (c + r) & 1, (c) => c & 1, (c, r) => r & 1, (c, r) => !((c + r) & 1)];
  let onda = 0, proxima = 2.4;
  function soltarOnda(t) {
    const m = mascaras[onda % mascaras.length], lado = onda % 2 ? -1 : 1; onda++;
    for (const a of az) if (m(a.c, a.r)) a.voltas.push(t + (a.c * lado + a.r + 8) * .075 + a.s * .12);
  }
  // quartos de volta pedidos pela história (depende só da rolagem)
  function daHistoria(a, s) {
    const at = (Math.abs(a.c - .5) + Math.abs(a.r - .5)) * .02 + a.s * .05;
    const roda = ARRANJOS.roda.k(a.c, a.r), g = (x0, x1) => encaixe(lim((s - at - x0) / (x1 - x0)));
    let k = 0;
    if (s > 1.3) k += Math.min(roda, 3) * g(1.58, 1.84);
    if (s > 2.3) k += ((a.c + a.r) & 1 ? 1 : 0) * g(2.58, 2.86);
    if (s > 3.1) k += (a.r & 1 ? 1 : 0) * g(3.4, 3.7);
    return k;
  }

  // ---------- quadro a quadro ----------
  const o = new THREE.Object3D(), nada = new THREE.Matrix4().makeScale(0, 0, 0);
  let rol = null, mx = 0, my = 0, ax = 0, ay = 0, ligado = false, t0 = 0, relogio = 0, vista = null, tempoIni = 0;
  function camera(s) {
    let i = 0; while (i < quadros.length - 2 && s > quadros[i + 1].s) i++;
    const A = quadros[i], B = quadros[i + 1], folga = i === 0 ? [.12, .8] : [.3, .74], e = suave(A.s + (B.s - A.s) * folga[0], A.s + (B.s - A.s) * folga[1], s);
    const px = Math.exp(mix(Math.log(A.px), Math.log(B.px), e)), v = {}; for (const k of ["x", "y", "sx", "sy", "rx", "ry"]) v[k] = mix(A[k], B[k], e);
    const d = H / (2 * Math.tan(cam.fov * Math.PI / 360)) / px;
    cam.position.set(-(v.sx - W / 2) / px, (v.sy - H / 2) / px, d); cam.rotation.set(0, 0, 0);
    grupo.rotation.set(v.rx + ay * .06, v.ry + ax * .1, 0);
    // o ponto da vez fica na origem do grupo
    for (const f of [...malhas, reboco]) f.position.set(-v.x, -v.y, f === reboco ? -.002 : 0);
    sol.position.set(cam.position.x - 6, cam.position.y + 8, 11); alvo.position.set(cam.position.x, cam.position.y, 0);
    const vao = Math.max(W, H) / px * .62 + 1; if (Math.abs(vao - sol.shadow.camera.right) > .4) { Object.assign(sol.shadow.camera, { left: -vao, right: vao, top: vao, bottom: -vao }); sol.shadow.camera.updateProjectionMatrix(); }
    vista = { px, ...v };
  }
  // computador fraco: baixa a definição da cena em vez de engasgar
  let lentos = 0, contados = 0;
  function medirFolego(ms) {
    if (folego > 1 || ms > 1500) return;
    lentos += ms; if (++contados < 8) return;
    if (lentos / contados > 42) { folego++; const l = 2048 >> folego; sol.shadow.mapSize.set(l, l); sol.shadow.map?.dispose(); sol.shadow.map = null; medir(); }
    lentos = contados = 0;
  }
  let desenhou = false;
  function desenhar(agora) {
    if (!ligado) return; requestAnimationFrame(desenhar);
    if (desenhou) medirFolego(agora - t0);
    const dt = Math.min(.1, (agora - t0) / 1000 || 0); t0 = agora; relogio += dt; const t = relogio;
    const alvoS = lim((scrollY - palco.offsetTop) / alto / 4) * 4;
    rol = rol === null ? alvoS : rol + (alvoS - rol) * (1 - Math.exp(-dt * 9));
    if (Math.abs(alvoS - rol) > 1.2) rol = alvoS;
    ax += (mx - ax) * dt * 4; ay += (my - ay) * dt * 4;
    const s = rol;
    if ((s < .12 || s > 3.75) && t > proxima) { soltarOnda(t); proxima = t + 4.4; }
    // nada mudou desde o último quadro: não gasta bateria
    desenhou = sujo || t - tempoIni < 3 || Math.abs(alvoS - rol) > .0004 || Math.abs(mx - ax) + Math.abs(my - ay) > .002 || az.some((a) => a.voltas.length);
    if (!desenhou) return;
    sujo = false; camera(s);
    const historia = suave(.15, .7, s);
    for (const a of az) {
      // giros soltos no tempo
      let k = a.giros, sobe = 0;
      for (let i = 0; i < a.voltas.length; i++) { const u = lim((t - a.voltas[i]) / .95); k += encaixe(u); sobe += Math.sin(Math.PI * u); if (u >= 1) { a.giros++; a.voltas.splice(i--, 1); } }
      if (s < .15) a.base = a.giros + a.voltas.length;
      const inicio = ARRANJOS.roda.k(a.c, a.r);
      k += inicio * (1 - historia) - a.base * historia + daHistoria(a, s);
      // está na parede? 0 fora, 1 assentado
      let cai = 0, chega = 1;
      const aneis = Math.max(Math.abs(a.c - .5), Math.abs(a.r - .5));
      if (a.chave) { chega = 1; }
      else if (s < 1.1) { chega = a.naAbertura ? 1 : 0; cai = suave(0, 1, (s - .13 - a.s * .22 - (a.r + LIN) / (2 * LIN) * -.08 - .08) / .42); }
      else if (aneis < 1) chega = lim((s - 1.24 - (a.c * .06 + a.r * .1)) / .3);
      else if (aneis < 2) chega = lim((s - 2.12 - a.s * .22) / .3);
      else chega = lim((s - 3.02 - aneis * .045 - a.s * .1) / .3);
      // montagem ao abrir a página
      if (s < 1.1) chega *= lim((t - tempoIni - .1 - (a.c + 2) * .07 - (a.r + 3) * .05 - a.s * .25) / .6);
      if (chega <= 0 || cai >= 1) { a.malha.setMatrixAt(a.i, nada); continue; }
      const e = 1 - Math.pow(1 - chega, 3), voo = 1 - e;
      o.position.set(a.c + (s > 1.1 && !estreito ? voo * 1.6 : 0), -a.r - 11 * cai * cai + voo * -.6, voo * 3.4 + sobe * .42 + Math.sin(cai * Math.PI * .5) * 1.6);
      o.rotation.set(a.tx * (1 - sobe) + sobe * .16 + voo * -.9 + cai * (.5 + a.s2), a.ty + voo * (a.s - .5) * 1.6 + cai * (a.s - .5) * 1.8, -k * QUARTO + voo * (a.s2 - .5) * 1.4 + cai * (a.s2 - .5));
      o.scale.setScalar(Math.min(1, chega * 4));
      o.updateMatrix(); a.malha.setMatrixAt(a.i, o.matrix);
    }
    for (const f of malhas) f.instanceMatrix.needsUpdate = true;
    render.render(cena, cam);
  }

  // ---------- dedo e mouse: a peça tocada gira ----------
  const raio = new THREE.Raycaster(), plano = new THREE.Plane(), pt = new THREE.Vector3(), nz = new THREE.Vector3(), zero = new THREE.Vector3(); let ultima = null;
  function tocar(ev, forcar) {
    const q = tela.getBoundingClientRect(), x = ((ev.clientX - q.left) / W) * 2 - 1, y = -((ev.clientY - q.top) / H) * 2 + 1;
    mx = x; my = -y; if (!vista || q.bottom < 0 || ev.target.closest(".cartao,.topo,.botao")) return;
    raio.setFromCamera({ x, y }, cam); plano.setFromNormalAndCoplanarPoint(nz.set(0, 0, 1).applyQuaternion(grupo.quaternion), zero);
    if (!raio.ray.intersectPlane(plano, pt)) return; grupo.worldToLocal(pt);
    const c = Math.round(pt.x + vista.x), r = -Math.round(pt.y + vista.y), a = mapa.get(c + "," + r);
    if (!a || (a === ultima && !forcar)) return; ultima = a;
    if (rol > .12 && rol < 3.7) return;
    if (!a.voltas.some((v) => v < relogio + .1)) a.voltas.push(relogio);
  }
  if (matchMedia("(hover: hover)").matches) palco.addEventListener("pointermove", (e) => tocar(e), { passive: true });
  palco.addEventListener("click", (e) => tocar(e, true));

  medir(); addEventListener("resize", medir); document.fonts?.ready.then(medir);
  // só trabalha quando aparece
  new IntersectionObserver(([e]) => { const liga = e.isIntersecting; if (liga && !ligado) { ligado = true; t0 = performance.now(); requestAnimationFrame(desenhar); } ligado = liga; }).observe(tela);
  document.addEventListener("visibilitychange", () => { t0 = performance.now(); });
  tela.addEventListener("webglcontextlost", () => { ligado = false; });
}
