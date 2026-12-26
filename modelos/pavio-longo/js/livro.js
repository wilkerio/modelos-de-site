// liga a rolagem às folhas: desenhar, colorir, entrar na cena e virar
import { VERTICE, FRAGMENTO } from "./tinta.js";

const entre = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const ENTRA = [0.42, 0.86], VIRA = [0.88, 1.27], ALTURA = 1.4;

function ruido(gl) {
  const N = 256, dados = new Uint8Array(N * N * 4);
  let semente = 7;
  const sorte = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  for (let c = 0; c < 4; c++) {
    const soma = new Float32Array(N * N);
    for (let o = 0, g = 4, peso = 0.5; o < 5; o++, g *= 2, peso /= 2) {
      const grade = Float32Array.from({ length: g * g }, sorte);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = (x / N) * g, v = (y / N) * g, i = u | 0, j = v | 0, i2 = (i + 1) % g, j2 = (j + 1) % g;
        let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
        const l = (p, q, t) => p + (q - p) * t;
        soma[y * N + x] += peso * l(l(grade[j * g + i], grade[j * g + i2], a), l(grade[j2 * g + i], grade[j2 * g + i2], a), b);
      }
    }
    for (let k = 0; k < N * N; k++) dados[k * 4 + c] = Math.min(255, Math.max(0, ((soma[k] / 0.97 - 0.5) * 1.7 + 0.5) * 255));
  }
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, dados);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return t;
}

export function livro() {
  const caixa = document.querySelector(".livro"), tela = caixa.querySelector("canvas"), raiz = document.documentElement;
  const gl = tela.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return;
  const prog = gl.createProgram();
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = {};
  for (const n of ["uA", "uB", "uRuido", "uTela", "uPontos", "uHora", "uVira", "uRetrato", "uEstA", "uEstB", "uFotoA", "uFotoB", "uNivelA", "uNivelB"]) u[n] = gl.getUniformLocation(prog, n);
  gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); gl.uniform1i(u.uRuido, 2);
  gl.activeTexture(gl.TEXTURE2);
  ruido(gl);
  gl.activeTexture(gl.TEXTURE0);

  const vazia = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, vazia);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([210, 200, 175, 255]));

  const folhas = [...caixa.querySelectorAll(".folha")].map((el) => {
    const nivel = el.dataset.nivel.split(" ").map(Number), foco = el.dataset.foco.split(" ").map(Number);
    return { el, img: el.querySelector("img"), texto: el.querySelector(".texto"), lado: el.dataset.lado === "esq" ? -1 : 1, nivel, foco, tinta: 0, cor: 0, prop: 1.5, tex: null };
  });
  raiz.classList.add("gl");

  let caiu = false;
  const desiste = () => { caiu = true; raiz.classList.remove("gl"); folhas.forEach((f) => (f.texto.style.opacity = "")); };
  tela.addEventListener("webglcontextlost", desiste);

  const carrega = (f) => {
    if (!f || f.pediu) return;
    f.pediu = true;
    f.img.loading = "eager";
    const pronto = () => {
      if (caiu) return;
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.img); } catch { return desiste(); }
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
      f.prop = f.img.naturalWidth / f.img.naturalHeight;
      f.tex = t;
    };
    f.img.decode().then(pronto, () => { if (f.img.complete && f.img.naturalWidth) pronto(); else if (f === folhas[0]) desiste(); });
  };
  carrega(folhas[0]);
  addEventListener("load", () => carrega(folhas[1]), { once: true });
  if (document.readyState === "complete") carrega(folhas[1]);

  let escala = Math.min(devicePixelRatio || 1, 1.5), larg = 0, alt = 0, emPe = false;
  const mede = () => {
    larg = tela.clientWidth; alt = tela.clientHeight;
    tela.width = Math.round(larg * escala); tela.height = Math.round(alt * escala);
    gl.viewport(0, 0, tela.width, tela.height);
    gl.uniform2f(u.uTela, larg, alt);
    gl.uniform1f(u.uPontos, tela.width);
    emPe = matchMedia("(max-width: 700px), (max-aspect-ratio: 4/5)").matches;
    gl.uniform1f(u.uRetrato, emPe ? 1 : 0);
    // em pé, o desenho termina um pouco antes do título
    folhas.forEach((f) => {
      const t = f.texto.firstElementChild.getBoundingClientRect().top - f.texto.getBoundingClientRect().top;
      f.fim = Math.min(0.6, Math.max(0.3, t / alt - 0.075));
    });
  };
  mede();
  document.fonts.ready.then(() => { if (!caiu) mede(); });
  addEventListener("resize", () => { if (!caiu) mede(); });

  let visivel = true, antes = 0, lentos = 0, quadro = 0;
  const manda = (n, f, dive) => {
    const s = n === "A" ? 0 : 1;
    gl.activeTexture(gl.TEXTURE0 + s);
    gl.bindTexture(gl.TEXTURE_2D, f?.tex || vazia);
    gl.uniform4f(u["uEst" + n], f?.tex ? f.tinta : 0, f ? f.cor : 0, dive, f ? (emPe ? f.fim : f.lado) : -1);
    if (f) { gl.uniform4f(u["uFoto" + n], f.foco[0], f.foco[1], f.prop, f.nivel[2]); gl.uniform2f(u["uNivel" + n], f.nivel[0], f.nivel[1]); }
  };

  const pinta = (agora) => {
    quadro = 0;
    if (caiu || !visivel) return;
    const passou = Math.min(0.25, (agora - antes) / 1000 || 0.016);
    // aparelho lento: menos pontos na tela, mesma cena
    const demora = agora - antes, sofre = demora > 110, menor = sofre ? 0.4 : 0.7;
    if (demora > 34 && demora < 3000) {
      lentos += sofre ? 9 : 1;
      if (lentos > 24 && escala > menor) { escala = Math.max(menor, escala * (sofre ? 0.6 : 0.8)); lentos = 0; mede(); }
    } else if (lentos > 0) lentos--;
    antes = agora;

    const janela = innerHeight, onde = -caixa.getBoundingClientRect().top / janela;
    const i = Math.max(0, Math.min(folhas.length - 1, Math.floor(onde / ALTURA)));
    const v = onde - i * ALTURA, ultima = i === folhas.length - 1;
    const vira = ultima ? 0 : entre(...VIRA, v), dive = entre(...ENTRA, v);
    carrega(folhas[i]); carrega(folhas[i + 1]);

    folhas.forEach((f, k) => {
      const aberta = k === i || (k === i + 1 && vira > 0.4);
      if (aberta && f.tex) {
        f.tinta = Math.min(1, f.tinta + passou / 2.1);
        if (f.tinta > 0.62) f.cor = Math.min(1, f.cor + passou / 2.6);
        // quem rola depressa não encontra a cena sem cor
        if (k === i && dive > 0) { f.tinta = Math.max(f.tinta, Math.min(1, dive * 1.6)); f.cor = Math.max(f.cor, Math.min(1, dive * 1.5)); }
      } else if (!aberta && (k > i + 1 || (k === i + 1 && vira < 0.02))) f.tinta = f.cor = 0;
      const w = onde - k * ALTURA;
      // depois que a folha passou, o texto volta a existir fora da tela
      const passada = w >= ALTURA, some = !passada && w > 0.56;
      f.texto.style.opacity = passada ? 1 : (k ? entre(-0.32, -0.08, w) : 1) * (1 - entre(0.36, 0.56, w));
      f.texto.style.visibility = some ? "hidden" : "";
    });

    manda("A", folhas[i], dive);
    manda("B", folhas[i + 1], 0);
    gl.uniform1f(u.uHora, (agora / 1000) % 3600);
    gl.uniform1f(u.uVira, vira);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    quadro = requestAnimationFrame(pinta);
  };
  const acorda = () => { if (!quadro && !caiu) { antes = performance.now(); quadro = requestAnimationFrame(pinta); } };
  new IntersectionObserver((e) => { visivel = e[0].isIntersecting; if (visivel) acorda(); else folhas.forEach((f) => { f.texto.style.opacity = 1; f.texto.style.visibility = ""; }); }, { rootMargin: "10% 0px" }).observe(caixa);
  acorda();
}
