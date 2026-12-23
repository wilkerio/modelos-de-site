// Cartão visto de lado, em escala: 10 unidades por cm, página de 15 cm.
export function conta(vivo) {
  const svg = document.getElementById("lateral"), rd = document.getElementById("r-d"), rh = document.getElementById("r-h"), botao = document.getElementById("fecha"), v = document.getElementById("veredito");
  const cm = (n) => String(n).replace(".", ",") + " cm";
  svg.innerHTML = `<g stroke-linecap="square" fill="none">
    <path stroke="#2a1433" stroke-opacity=".25" stroke-width=".8" stroke-dasharray="3 3" d="M150-160V24"/>
    <path stroke="#0d5247" stroke-width="5" d="M0 3H150"/><path class="cp" stroke="#0d5247" stroke-width="5"/>
    <path class="ti" stroke="#1c8a74" stroke-width="3"/><path class="pc" stroke="#ffb000" stroke-width="6"/><path class="so" stroke="#d92f2b" stroke-width="6"/>
    <path class="cd" stroke="#2a1433" stroke-width="1"/></g><text x="150" y="-164" text-anchor="middle">borda do cartão</text><text class="td" text-anchor="middle" y="24"></text><text class="th"></text>`;
  const q = (s) => svg.querySelector(s); let ab = 1, alvo = 1, quadro = 0;
  function desenha() {
    const d = rd.value * 10, h = rh.value * 10, a = (1 - ab) * 89 * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), L = (x, y) => `${x.toFixed(1)} ${(-y).toFixed(1)}`;
    q(".cp").setAttribute("d", `M0 0L${L(150 * s, 150 * c)}`);
    q(".ti").setAttribute("d", `M${L(h * s, h * c)}L${L(d + h * s, h * c)}`);
    const fora = Math.max(0, d + h * s - 150), dentro = s > 0.001 ? Math.min(h, Math.max(0, (150 - d) / s)) : h;
    q(".pc").setAttribute("d", `M${L(d, 0)}L${L(d + dentro * s, dentro * c)}`);
    q(".so").setAttribute("d", fora > 0.1 ? `M${L(d + dentro * s, dentro * c)}L${L(d + h * s, h * c)}` : "");
    q(".cd").setAttribute("d", `M0 11V17M${d} 11V17M0 14H${d}`); q(".td").setAttribute("x", d / 2 < 16 ? 16 : d / 2); q(".td").textContent = cm(+rd.value);
    q(".th").setAttribute("x", (d + h * s / 2 + 8 + s * (h / 2 - 28)).toFixed(1)); q(".th").setAttribute("y", (-h * c * (1 + s) / 2 - s * 9).toFixed(1)); q(".th").textContent = cm(+rh.value);
  }
  function texto() {
    document.getElementById("v-d").textContent = cm(+rd.value); document.getElementById("v-h").textContent = cm(+rh.value);
    const soma = +rd.value + +rh.value, r = 15 - soma; v.classList.toggle("passa", r < 0);
    v.textContent = r > 0 ? `Fecha, com ${cm(r)} de folga.` : r === 0 ? "Fecha no limite. Aqui a gente tira 2 mm." : `Não fecha: sobram ${cm(-r)} para fora.`;
  }
  const anda = () => { quadro = 0; ab += (alvo - ab) * 0.13; if (Math.abs(alvo - ab) < 0.003) ab = alvo; else quadro = requestAnimationFrame(anda); desenha(); };
  const vai = (n) => { alvo = n; botao.textContent = n ? "Fechar o cartão" : "Abrir o cartão"; if (!vivo) { ab = n; desenha(); } else if (!quadro) quadro = requestAnimationFrame(anda); };
  botao.addEventListener("click", () => vai(alvo ? 0 : 1)); for (const r of [rd, rh]) r.addEventListener("input", () => { texto(); desenha(); });
  texto(); desenha();
}
