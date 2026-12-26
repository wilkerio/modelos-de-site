// Apaga e acende a luz dentro de uma foto de verdade.
// A versão borrada da foto diz de onde vem a claridade. Dividindo uma pela outra sobra a cena sem lâmpada, sob a lua.
import { cores, ritmos, estado } from "./estado.js";

const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; v.y = 1.-v.y; gl_Position = vec4(p,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 saida;
uniform sampler2D uA, uB;
uniform vec4 uQA, uQB;      // recorte: escala e deslocamento
uniform vec4 uTA, uTB;      // placa de loja que não pode aparecer: fica borrada
uniform vec3 uCA, uCB;      // x: 1 foto de noite, .5 vitrine, 0 foto de dia, y: quanto escurece apagada, z: claridade da lua
uniform float uPA, uPB, uTroca, uT, uCorForca, uVarias, uRitmo, uProp;
uniform vec3 uCor;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*4375.85); }
float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
vec3 paleta(float x){ x=fract(x)*5.;
  vec3 a=vec3(1.,.3,.22), b=vec3(1.,.74,.2), c=vec3(.2,.85,.5), d=vec3(.28,.58,1.1), e=vec3(1.,.42,.75);
  vec3 r=mix(a,b,smoothstep(.3,.7,x)); r=mix(r,c,smoothstep(1.3,1.7,x)); r=mix(r,d,smoothstep(2.3,2.7,x)); r=mix(r,e,smoothstep(3.3,3.7,x)); return mix(r,a,smoothstep(4.3,4.7,x)); }
float quente(vec3 c){ return min(c.r, c.g*1.22)-c.b; }
vec3 cena(sampler2D foto, vec4 q, vec4 tapa, vec3 cfg, float prog){
  vec2 uv = v*q.xy+q.zw;
  float fora = max(max(-uv.x, uv.x-1.), 0.);
  float nivel = fora>0. ? min(6., 2.+fora*30.) : 0.;
  if(q.x>1.) uv.x = clamp(uv.x, .012, .988);
  vec3 c = fora>0. ? textureLod(foto, uv, nivel).rgb : texture(foto, uv).rgb;
  vec3 b3 = textureLod(foto, uv, 3.5).rgb, b5 = textureLod(foto, uv, 5.5).rgb;
  vec2 m = smoothstep(tapa.xy-.006, tapa.xy, uv)*(1.-smoothstep(tapa.zw, tapa.zw+.006, uv));
  c = mix(c, b5*.8, m.x*m.y);
  float lum = dot(c, vec3(.3,.59,.11));
  float luz = dot(b5, vec3(.3,.59,.11))*.6 + dot(b3, vec3(.3,.59,.11))*.4;
  // apagada
  float refl = min(lum/(luz+.11), 1.35);
  vec3 lua = vec3(.27,.5,.72)*refl*(.1+.5*sqrt(luz))*cfg.z;
  float ponto = smoothstep(.1,.34,quente(c));
  float claro = max(quente(c), (lum-dot(b3,vec3(.3,.59,.11)))*step(-.01, quente(b3)));
  vec3 dia = mix(c, vec3(.12,.14,.1)+c*.12, smoothstep(.07,.17,claro));
  vec3 apagada = mix(dia, lua, cfg.y);
  // acesa, na cor escolhida
  vec2 esc = vec2(uProp,1.)*13.;
  float n = ruido(v*esc);
  vec3 cor = mix(uCor, paleta(floor(h(floor(v*vec2(uProp,1.)*34.))*5.)/5.), uVarias);
  float peso = uCorForca*smoothstep(.02,.22,quente(c)/(max(c.r,.12)));
  // na colorida só a lâmpada e o brilho em volta mudam; a parede continua da cor dela
  // lâmpada é ponto claro sozinho: mais claro que os quatro lados. Beirada de parede não passa
  vec3 pes = vec3(.3,.59,.11);
  float lado = max(max(dot(textureLod(foto,uv+vec2(.009,0.),2.5).rgb,pes), dot(textureLod(foto,uv-vec2(.009,0.),2.5).rgb,pes)),
                   max(dot(textureLod(foto,uv+vec2(0.,.013),2.5).rgb,pes), dot(textureLod(foto,uv-vec2(0.,.013),2.5).rgb,pes)));
  float perto = smoothstep(.02,.14, lum-lado)*smoothstep(.42,.72,c.r);
  // na rua, só o varal do fundo: o mato da beirada fica da cor dele
  if(tapa.x<1.) perto *= smoothstep(.34,.4,uv.x)*(1.-smoothstep(.66,.7,uv.x))*smoothstep(.56,.6,uv.y);
  peso *= mix(1., perto, uVarias);
  vec3 tingida = mix(c, mix(lum*cor*1.45, vec3(1.), smoothstep(.82,1.,lum)*.75), peso);
  float brilho = max(0., quente(b3)-.03);
  vec3 tom = mix(vec3(1.,.72,.36), cor, uCorForca);
  // na palmeira entram também voltas de luz em torno do tronco
  float volta = 0.;
  if(cfg.x<.1 && abs(uv.x-.5)<.09 && uv.y>.54){
    float e = (uv.x-.5)/.043, linha = (uv.y - e*.011)/.042, k = clamp(floor((e+1.)*2.), 0., 3.);
    vec2 d = vec2((e-(k*.5-.75))*.043*.667, (fract(linha)-.5)*.042);
    float dd = dot(d,d); volta = exp(-dd*90000.)*1.6 + exp(-dd*7000.)*.5;
    volta *= smoothstep(1.5,.9,abs(e))*smoothstep(.555,.575,uv.y);
  }
  vec3 somada = apagada + tom*(smoothstep(.07,.24,claro)*1.1 + min(brilho*3.5,.8) + volta);
  vec3 vitrine = tingida*mix(vec3(.5,.56,.74), vec3(1.08,1.,.92), smoothstep(.03,.25,quente(b3)+quente(c)*.6));
  vec3 acesa = cfg.x>.9 ? tingida : cfg.x>.4 ? vitrine : somada;
  float vez = v.x*.62+n*.38;
  float a = smoothstep(vez-.05, vez+.05, prog*1.1-.05);
  float r = 1.;
  if(uRitmo>.5) r = .86+.14*sin(uT*1.5);
  if(uRitmo>1.5) r = .68+.32*sin(uT*3.1-v.x*9.);
  if(uRitmo>2.5) r = .7+.3*sin(uT*3.6+floor(n*3.)*2.1);
  return mix(apagada, acesa, a*r);
}
void main(){
  vec3 x = cena(uA,uQA,uTA,uCA,uPA);
  if(uTroca>.001){ float t=smoothstep(0.,1.,uTroca); x = mix(x, cena(uB,uQB,uTB,uCB,uPB), t); }
  saida = vec4(x,1.);
}`;

export function criaLuz(tela, fotos) {
  const gl = tela.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const parte = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const prog = gl.createProgram();
  gl.attachShader(prog, parte(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, parte(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(prog, 0, "p"); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = {}; const U = (n) => (u[n] ??= gl.getUniformLocation(prog, n));
  gl.uniform1i(U("uA"), 0); gl.uniform1i(U("uB"), 1);

  function textura(f) {
    if (f.tex || !f.img.complete || !f.img.naturalWidth) return !!f.tex;
    f.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, f.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    f.prop = f.img.naturalWidth / f.img.naturalHeight; return true;
  }
  let L = 0, A = 0;
  const mede = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(tela.clientWidth * d), h = Math.round(tela.clientHeight * d);
    if (w && h && (w !== L || h !== A)) { tela.width = L = w; tela.height = A = h; gl.viewport(0, 0, w, h); api.sujo = true; }
  };
  const recorte = (f) => {
    const c = L / A, [fx, fy] = f.foco;
    if (c < f.prop) { const s = c / f.prop; return [s, 1, fx * (1 - s), 0]; }
    if (f.encaixa) { const s = c / f.prop; return [s, 1, .5 - f.encaixa * s, 0]; }
    const s = f.prop / c; return [1, s, 0, fy * (1 - s)];
  };
  const api = {
    sujo: true,
    pinta({ a = 0, b = 0, troca = 0, pa = 1, pb = 0, t = 0 }) {
      mede(); if (!L) return false;
      const x = fotos[a], y = fotos[b]; if (!textura(x)) return false;
      if (!textura(y)) { troca = 0; }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.tex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (y.tex || x.tex));
      const cor = cores[estado.cor];
      gl.uniform4fv(U("uQA"), recorte(x)); gl.uniform4fv(U("uQB"), recorte(y.tex ? y : x));
      gl.uniform4fv(U("uTA"), x.tapa || [2, 2, 2, 2]); gl.uniform4fv(U("uTB"), y.tapa || [2, 2, 2, 2]);
      gl.uniform3fv(U("uCA"), x.cfg); gl.uniform3fv(U("uCB"), y.cfg);
      gl.uniform1f(U("uPA"), pa); gl.uniform1f(U("uPB"), pb); gl.uniform1f(U("uTroca"), troca);
      gl.uniform1f(U("uT"), t); gl.uniform1f(U("uProp"), L / A); gl.uniform3fv(U("uCor"), cor.rgb);
      gl.uniform1f(U("uCorForca"), estado.cor === "ambar" ? 0 : 1); gl.uniform1f(U("uVarias"), estado.cor === "colorida" ? 1 : 0);
      gl.uniform1f(U("uRitmo"), ritmos[estado.ritmo][1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3); api.sujo = false; tela.classList.add("pronta"); return true;
    },
  };
  new ResizeObserver(() => { api.sujo = true; }).observe(tela);
  return api;
}
