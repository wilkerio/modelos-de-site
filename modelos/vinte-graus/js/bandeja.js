// A bandeja de revelador. O papel entra branco, as sombras da foto surgem primeiro e as luzes por último.
// Tudo é calculado na placa de vídeo, sem biblioteca. Só desenha quando a primeira tela aparece.
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const secao = document.querySelector(".bandeja"), tela = document.querySelector(".liquido");
const relogio = document.querySelector(".relogio b"), etapa = document.querySelector(".relogio span"), outra = document.querySelector(".outra-folha");
const larga = innerWidth > 800 ? 1400 : 900;
const FOTOS = ["7/a-long-walk.jpg", "35/hKViPxgDRGuiGns6wv5S_IMG_5317.jpeg", "20/bw-room.JPG"].map((f) => `https://images.unsplash.com/${f}?w=${larga}&q=70&auto=format&fit=crop`);

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `precision highp float;
uniform vec2 R; uniform float T, D, G, F, S; uniform vec4 P; uniform sampler2D I; uniform vec3 O[8];
float acaso(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mancha(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(acaso(i), acaso(i+vec2(1,0)), f.x), mix(acaso(i+vec2(0,1)), acaso(i+vec2(1,1)), f.x), f.y); }
// altura do líquido: balanço lento da bandeja, ondas curtas e os anéis de quem mexe
float agua(vec2 p){
  float s = sin(p.x*2.6 + T*.9 + sin(p.y*2.1 - T*.6))*.55 + sin(p.y*4.3 - T*1.1 + p.x*1.4)*.32;
  s += sin((p.x + p.y*.7)*9.5 - T*1.9 + sin(p.y*5. + T))*.09 + sin((p.x*.8 - p.y)*14. + T*2.2)*.045;
  for (int i = 0; i < 8; i++) { float a = T - O[i].z; if (a < 0. || a > 4.) continue; float d = distance(p, O[i].xy);
    s += sin(d*44. - a*13.) * exp(-d*2.6 - a*1.2) * smoothstep(a*.62 + .03, a*.62 - .1, d) * .34; }
  return s;
}
float caixa(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  float m = min(R.x, R.y); vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y) / m, c = R / m;
  float e = .006, h = agua(p); vec2 g = vec2(agua(p + vec2(e, 0.)) - h, agua(p + vec2(0., e)) - h) / e;
  // paredes da bandeja
  float beira = caixa(p - c*.5, c*.5 - F, .07), dentro = smoothstep(.004, -.004, beira + .055);
  vec2 q = p + g * .0024 * dentro;
  // lâmpada que balança no alto
  vec2 l = vec2(c.x*.74 + sin(T*.5)*.05, c.y*.3 + cos(T*.37)*.03);
  float luz = .2 + .95 * exp(-dot(p - l, p - l) * (c.x > c.y ? .95 : 1.5));
  // fundo com canaletas
  float canal = smoothstep(.12, .0, abs(fract((q.x*.92 + q.y*.4) * 3.2) - .5));
  float tom = .27 - canal*.1 + h*.03;
  // folha de papel
  float cs = cos(G), sn = sin(G); vec2 v = q - P.xy; v = vec2(cs*v.x + sn*v.y, -sn*v.x + cs*v.y);
  float folha = caixa(v, P.zw, .004), sombra = caixa(v - vec2(-.012, .03), P.zw, .02);
  tom *= mix(.32, 1., smoothstep(-.03, .06, sombra));
  vec2 u = v / (P.zw - .04) * .5 + .5; float quadro = caixa(v, P.zw - .04, .001);
  vec2 w = u; float ap = (P.z - .04) / (P.w - .04);
  if (S > ap) w.x = .5 + (u.x - .5) * ap / S; else w.y = .5 + (u.y - .5) * S / ap;
  vec3 im = texture2D(I, clamp(w, 0., 1.)).rgb; float claro = dot(im, vec3(.3, .59, .11));
  claro = clamp((claro - .06) * 1.1, 0., 1.);
  float irregular = (mancha(u*3.2 + 4.) * .6 + mancha(u*9.) * .25 + mancha(u*31.) * .15 - .5) * .42;
  float quanto = smoothstep(0., .55, D * 1.75 - claro * .92 - .16 + irregular * (1.15 - D));
  float copia = mix(.97, claro, quanto * smoothstep(.0, .06, D));
  copia = mix(copia, .97, smoothstep(-.0015, .0015, quadro));
  copia *= 1. + h * .035; tom = mix(tom, copia, smoothstep(.002, -.002, folha));
  // tudo vira vermelho, e o branco vira salmão
  tom *= luz; vec3 cor = vec3(tom, tom*tom*.36 + tom*.045, tom*tom*.25 + tom*.025);
  // brilho da lâmpada na superfície
  vec3 n = normalize(vec3(-g*.16, 1.)); vec3 para = normalize(vec3(l - p, .75)); float br = pow(max(dot(n, normalize(para + vec3(0., 0., 1.))), 0.), 190.);
  cor += vec3(1., .5, .36) * br * .42 * dentro + vec3(.5, .06, .03) * pow(max(dot(n, normalize(para + vec3(0., 0., 1.))), 0.), 22.) * .1 * dentro;
  // parede e aba
  float par = smoothstep(-.055, .0, beira); vec3 lado = mix(vec3(.10, .008, .005), vec3(.42, .06, .03), par) * (luz * .9 + .1);
  cor = mix(lado, cor, dentro); cor = mix(cor, vec3(.95, .24, .14) * (luz*.8 + .06), smoothstep(.007, .0, abs(beira - .002)) * .85);
  cor = mix(cor, vec3(.035, .005, .005), smoothstep(.004, .01, beira));
  cor += (acaso(gl_FragCoord.xy + fract(T)) - .5) * .035;
  gl_FragColor = vec4(cor, 1.);
}`;

function comeca() {
  const gl = tela.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return;
  const peca = (tipo, txt) => { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, peca(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, peca(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const k of ["R", "T", "D", "G", "F", "S", "P", "I", "O"]) U[k] = gl.getUniformLocation(pr, k);
  // papel sem foto: entra na bandeja enquanto a primeira foto ainda está baixando
  const vazia = { t: gl.createTexture(), s: 1.5, vazia: true }; gl.bindTexture(gl.TEXTURE_2D, vazia.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  const texturas = [];
  const pega = (i) => texturas[i] ||= new Promise((ok) => {
    const im = new Image(); im.crossOrigin = "anonymous"; im.onerror = () => ok(null);
    im.onload = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      ok({ t, s: im.width / im.height }); };
    im.src = FOTOS[i];
  });

  let escala = Math.min(devicePixelRatio || 1, 1.5), W = 1, H = 1, qual = 0, atual = null, rev = 0, fase = "entra", marca = 0, T = 0, ult = 0, vista = true, pedido = 0, lentos = 0, on = 0, topoTitulo = 400;
  const ondas = new Float32Array(24).fill(-99);
  const titulo = secao.querySelector("h1");
  new ResizeObserver(() => { topoTitulo = titulo.getBoundingClientRect().top - secao.getBoundingClientRect().top; if (calmo && atual) desenha(); }).observe(secao.querySelector(".chamada"));
  const mede = () => { const b = secao.getBoundingClientRect(); W = b.width; H = b.height; topoTitulo = titulo.getBoundingClientRect().top - b.top; tela.width = Math.round(W * escala); tela.height = Math.round(H * escala); gl.viewport(0, 0, tela.width, tela.height); };
  const onda = (x, y) => { const m = Math.min(W, H); ondas.set([x / m, y / m, T], on * 3); on = (on + 1) % 8; };

  function desenha() {
    const m = Math.min(W, H), cel = W <= 800 || (W <= 1100 && H >= W), c = [W / m, H / m];
    // onde fica o papel: à direita no computador, no alto no celular
    let hw = cel ? .49 : Math.min(c[0] * .285, .46), hh = hw / 1.42; let x = cel ? .53 : c[0] * .695, y = cel ? c[1] * .272 : .5, giro = cel ? -.075 : -.1;
    if (cel) { const alto = 66 / m, livre = topoTitulo / m - alto; hw = Math.min(.49, Math.max(.2, (livre / 2 - .035) * 1.36)); y = alto + livre / 2; hh = hw / 1.42; if (hw < .4) x = .56; }
    const s = Math.min(1, marca / 1.3), suave = 1 - Math.pow(1 - s, 3);
    if (fase === "entra") { x += (1 - suave) * .5; y += (1 - suave) * -1.25; giro += (1 - suave) * .5; }
    if (fase === "sai") { const k = s * s; x += k * 1.5; y += k * .3; giro += k * .4; }
    giro += Math.sin(T * .55) * .012; x += Math.sin(T * .42) * .008; y += Math.cos(T * .5) * .006;
    gl.uniform2f(U.R, tela.width, tela.height); gl.uniform1f(U.T, T); gl.uniform1f(U.D, rev); gl.uniform1f(U.G, giro); gl.uniform1f(U.F, cel ? .025 : .03);
    gl.uniform1f(U.S, atual.s); gl.uniform4f(U.P, x, y, hw, hh); gl.uniform3fv(U.O, ondas); gl.bindTexture(gl.TEXTURE_2D, atual.t); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const conta = () => { const s = Math.round(rev * 90), t = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; if (relogio.textContent !== t) relogio.textContent = t;
    const e = rev >= 1 ? "revelada" : rev > .5 ? "chegam os cinzas" : rev > .17 ? "surgem as sombras" : "papel branco"; if (etapa.textContent !== e) etapa.textContent = e; };
  async function troca() { if (fase === "sai") return; fase = "sai"; marca = 0; qual = (qual + 1) % FOTOS.length; const nova = pega(qual); await new Promise((r) => setTimeout(r, 900)); const n = await nova; if (n) atual = n; rev = 0; fase = "entra"; marca = 0; }

  function quadro(agora) {
    pedido = 0; if (!vista) return; const dt = Math.min(.1, (agora - ult) / 1000 || .016);
    // aparelho lento: baixa a densidade em vez de travar
    if (ult && agora - ult > 34) { if (++lentos > 24 && escala > .6) { escala = Math.max(.6, escala * .75); lentos = 0; mede(); } } else lentos = Math.max(0, lentos - 1);
    ult = agora; T += dt; marca += dt;
    if (fase === "entra" && marca > .7) { const antes = rev; rev = Math.min(atual.vazia ? .06 : 1, rev + dt / 10); if (antes < 1 && rev >= 1) marca = 2; if (rev >= 1 && marca > 11) troca(); }
    if (Math.random() < dt * .35) onda(W * (.45 + Math.random() * .5), H * Math.random());
    conta(); desenha(); pedido = requestAnimationFrame(quadro);
  }
  const anda = () => { if (!pedido && vista) { ult = 0; pedido = requestAnimationFrame(quadro); } };

  const primeira = pega(0);
  if (calmo) { primeira.then((n) => { if (!n) return; atual = n; mede(); rev = 1; marca = 9; T = 2; desenha(); conta(); tela.classList.add("pronto"); addEventListener("resize", () => { mede(); desenha(); }); }); return; }
  atual = vazia; mede(); tela.classList.add("pronto"); outra.hidden = false; outra.addEventListener("click", troca);
  primeira.then((n) => { if (n && atual.vazia) atual = n; pega(1); });
  let ux = 0, uy = 0;
  secao.addEventListener("pointermove", (e) => { const b = secao.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, d = Math.hypot(x - ux, y - uy); if (d < 46) return; ux = x; uy = y; onda(x, y); if (fase === "entra" && marca > .7 && rev < 1 && !atual.vazia) rev = Math.min(1, rev + .008); }, { passive: true });
  secao.addEventListener("pointerdown", (e) => { const b = secao.getBoundingClientRect(); onda(e.clientX - b.left, e.clientY - b.top); }, { passive: true });
  new IntersectionObserver(([e]) => { vista = e.isIntersecting; anda(); }).observe(secao);
  addEventListener("resize", mede); anda();
}
comeca();
