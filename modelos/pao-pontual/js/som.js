// Barulho de palheta: estalos curtos de ruído. Começa desligado e só existe depois que a pessoa pede.
let ctx = null, ligado = false, ultimo = 0, ruido;
export function liga(v) {
  ligado = v; if (!v) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  if (!ctx) { ctx = new A(); ruido = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.004)); }
  ctx.resume();
}
export function estala(n) {
  if (!ligado || !ctx) return; const t = ctx.currentTime; if (t - ultimo < 0.018) return; ultimo = t;
  for (let k = 0; k < Math.min(4, 1 + n / 12); k++) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; f.type = "bandpass"; f.frequency.value = 1500 + Math.random() * 2600; f.Q.value = 1.2; g.gain.value = 0.05 + Math.random() * 0.06;
    s.connect(f).connect(g).connect(ctx.destination); s.start(t + Math.random() * 0.03);
  }
}
