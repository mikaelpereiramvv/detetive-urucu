/* =====================================================================
   Som — efeitos sintetizados com Web Audio API (nenhum arquivo de áudio)
   folha(): papel virando · lapis(): grafite escrevendo · carimbo()
   obturador(): câmera ao coletar pista · risco(): resposta errada
   ===================================================================== */
const Som = (() => {
  let ctx = null, ligado = true, ruidoBuf = null;

  function iniciar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      // buffer de ruído rosa-ish reaproveitado por todos os efeitos
      const n = ctx.sampleRate * 2;
      ruidoBuf = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = ruidoBuf.getChannelData(0);
      let b = 0;
      for (let i = 0; i < n; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = (Math.random() * 2 - 1) * 0.6 + b * 4; }
      return true;
    } catch (e) { ctx = null; return false; }
  }

  function ruido(inicio, dur, filtroTipo, freqA, freqB, ganho, q) {
    const src = ctx.createBufferSource();
    src.buffer = ruidoBuf;
    const f = ctx.createBiquadFilter();
    f.type = filtroTipo; f.Q.value = q || 1;
    f.frequency.setValueAtTime(freqA, inicio);
    f.frequency.exponentialRampToValueAtTime(freqB, inicio + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, inicio);
    g.gain.exponentialRampToValueAtTime(ganho, inicio + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, inicio + dur);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start(inicio, Math.random() * 1.5, dur + 0.05);
  }

  function pronto() { return ligado && iniciar(); }

  return {
    get ligado() { return ligado; },
    alternar() { ligado = !ligado; if (ligado) iniciar(); return ligado; },
    desbloquear() { if (ligado) iniciar(); },

    /* papel grosso virando: sopro + estalo da fibra */
    folha(rapida) {
      if (!pronto()) return;
      const t = ctx.currentTime, k = rapida ? 0.5 : 1;
      ruido(t, 0.32 * k, 'bandpass', 700, 2600, 0.35, 0.8);
      ruido(t + 0.18 * k, 0.22 * k, 'highpass', 2500, 5000, 0.12, 0.7);
      ruido(t + 0.3 * k, 0.08, 'bandpass', 1800, 900, 0.18, 2);
    },

    /* grafite riscando: grãos curtos de ruído agudo */
    lapis(duracao) {
      if (!pronto()) return;
      let t = ctx.currentTime + 0.05;
      const fim = t + (duracao || 0.9);
      while (t < fim) {
        const d = 0.03 + Math.random() * 0.07;
        ruido(t, d, 'bandpass', 3200 + Math.random() * 1800, 2600, 0.06 + Math.random() * 0.06, 3);
        t += d + Math.random() * 0.05;
      }
    },

    /* carimbo de madeira: baque grave + estalo */
    carimbo() {
      if (!pronto()) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.3);
      ruido(t, 0.06, 'lowpass', 2000, 400, 0.5, 0.7);
    },

    /* obturador mecânico */
    obturador() {
      if (!pronto()) return;
      const t = ctx.currentTime;
      ruido(t, 0.035, 'highpass', 3000, 6000, 0.35, 0.7);
      ruido(t + 0.07, 0.05, 'bandpass', 2200, 1400, 0.3, 1.5);
    },

    /* risco rápido de lápis (resposta errada) */
    risco() {
      if (!pronto()) return;
      const t = ctx.currentTime;
      ruido(t, 0.18, 'bandpass', 2500, 4200, 0.18, 2);
      ruido(t + 0.2, 0.16, 'bandpass', 4200, 2400, 0.15, 2);
    }
  };
})();
