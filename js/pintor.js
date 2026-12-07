/* =====================================================================
   Pintor — cenas PROVISÓRIAS pintadas em canvas.
   Só entram quando a foto real configurada em TRILHA_CONFIG não carrega.
   Cada pista é desenhada na sua própria coordenada (x%, y%), então os
   hotspots sempre caem sobre o elemento certo durante os testes.
   ===================================================================== */
const Pintor = (() => {
  const W = 1800, H = 1200;

  const rng = (seed) => () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };

  const TONS = {
    portico:  { ceu1: '#7fb0d6', ceu2: '#efe6cf', chao1: '#c9ab7f', chao2: '#8c6a45', folha: '#6f7f45', horiz: .5 },
    caatinga: { ceu1: '#8ab8da', ceu2: '#f1e7cf', chao1: '#c4a479', chao2: '#7d5f3e', folha: '#64773d', horiz: .46 },
    agua:     { ceu1: '#86b6d2', ceu2: '#e7e9d6', chao1: '#8f8a5c', chao2: '#4f4a30', folha: '#46652d', horiz: .42 },
    viveiro:  { ceu1: '#93bddb', ceu2: '#f2ead6', chao1: '#b39370', chao2: '#6e5238', folha: '#5f8240', horiz: .44 }
  };

  /* ---------- elementos de fundo ---------- */
  function ceu(c, t, luz) {
    const hz = H * t.horiz;
    const g = c.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, t.ceu1); g.addColorStop(1, t.ceu2);
    c.fillStyle = g; c.fillRect(0, 0, W, hz + 8);
    const sx = W * luz.x / 100, sy = H * luz.y / 100;
    const s = c.createRadialGradient(sx, sy, 10, sx, sy, W * .55);
    s.addColorStop(0, 'rgba(255,250,230,.95)'); s.addColorStop(.2, 'rgba(255,240,200,.35)'); s.addColorStop(1, 'rgba(255,240,200,0)');
    c.fillStyle = s; c.fillRect(0, 0, W, H);
  }

  function serra(c, r, y, amp, cor) {
    c.fillStyle = cor; c.beginPath(); c.moveTo(0, H);
    let d = 0;
    for (let x = 0; x <= W + 20; x += 18) {
      d = d * .9 + (r() - .5) * amp * .5;
      c.lineTo(x, y + d + Math.sin(x / 300) * amp * .6);
    }
    c.lineTo(W, H); c.closePath(); c.fill();
  }

  function chao(c, r, t) {
    const hz = H * t.horiz;
    const g = c.createLinearGradient(0, hz, 0, H);
    g.addColorStop(0, t.chao1); g.addColorStop(1, t.chao2);
    c.fillStyle = g; c.fillRect(0, hz, W, H - hz);
    // grãos, cascalho e manchas
    for (let i = 0; i < 14000; i++) {
      const p = Math.pow(r(), .75), y = hz + p * (H - hz), x = r() * W, s = .6 + p * 3.4;
      const v = r();
      c.fillStyle = v < .45 ? `rgba(60,40,22,${.12 + r() * .2})` : v < .85 ? `rgba(240,225,195,${.1 + r() * .22})` : `rgba(120,110,95,${.3})`;
      c.beginPath(); c.ellipse(x, y, s * (1 + r()), s * .7, r() * 3, 0, 7); c.fill();
    }
    // tufos de capim
    c.lineCap = 'round';
    for (let i = 0; i < 520; i++) {
      const p = Math.pow(r(), .8), y = hz + p * (H - hz), x = r() * W, h = 6 + p * 34;
      c.strokeStyle = r() < .5 ? `rgba(150,140,70,.55)` : `rgba(90,105,50,.5)`;
      c.lineWidth = .6 + p * 1.6;
      for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (r() - .5) * h, y - h * .6, x + (r() - .5) * h * .8, y - h); c.stroke(); }
    }
  }

  function galho(c, r, x, y, len, ang, w, prof, folha, dens) {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    c.lineWidth = w; c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo((x + x2) / 2 + (r() - .5) * len * .3, (y + y2) / 2, x2, y2); c.stroke();
    if (prof <= 0 || len < 5) {
      if (folha) {
        for (let i = 0; i < dens; i++) {
          c.fillStyle = folha.replace('A', (.35 + r() * .5).toFixed(2));
          c.beginPath(); c.ellipse(x2 + (r() - .5) * len * 2.2, y2 + (r() - .5) * len * 1.4, 2 + r() * len * .22, 1.5 + r() * len * .14, r() * 3, 0, 7); c.fill();
        }
      }
      return;
    }
    const n = 2 + (r() < .45 ? 1 : 0);
    for (let i = 0; i < n; i++) galho(c, r, x2, y2, len * (.62 + r() * .2), ang + (r() - .5) * 1.15, w * .66, prof - 1, folha, dens);
  }

  function arvore(c, r, x, y, h, op) {
    op = op || {};
    c.strokeStyle = op.tronco || '#7b7166'; c.lineCap = 'round';
    galho(c, r, x, y, h * .32, -Math.PI / 2 + (r() - .5) * .3, h * .045, op.prof || 6, op.folha || 'rgba(90,110,55,A)', op.dens || 7);
  }

  function faixaMata(c, r, t, y, n, h, op) {
    for (let i = 0; i < n; i++) arvore(c, r, r() * W, y + r() * 30, h * (.6 + r() * .6), op);
  }

  function pedra(c, r, x, y, w, h) {
    c.save();
    c.beginPath();
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + i / 14 * Math.PI, rr = 1 + (r() - .5) * .25;
      c.lineTo(x + Math.cos(a) * w * rr, y + Math.sin(a) * h * rr);
    }
    c.closePath();
    const g = c.createLinearGradient(x, y - h, x, y);
    g.addColorStop(0, '#b1aa9b'); g.addColorStop(.6, '#7f786c'); g.addColorStop(1, '#4c473f');
    c.fillStyle = g; c.fill(); c.clip();
    for (let i = 0; i < 120; i++) { c.fillStyle = r() < .5 ? 'rgba(220,210,150,.35)' : 'rgba(40,36,30,.25)'; c.beginPath(); c.arc(x + (r() - .5) * w * 2, y - r() * h, 1 + r() * 4, 0, 7); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(30,20,10,.25)'; c.beginPath(); c.ellipse(x + w * .1, y + 4, w * 1.05, h * .12, 0, 0, 7); c.fill();
  }

  /* coluna de cacto com volume (camadas de traço) */
  function coluna(c, pts, w) {
    const passo = (lw, cor, dx) => {
      c.strokeStyle = cor; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x + dx, y) : c.moveTo(x + dx, y)); c.stroke();
    };
    passo(w, '#2f4a2c', 0); passo(w * .7, '#4d6e40', -w * .06); passo(w * .32, '#7d9c62', -w * .2); passo(w * .1, 'rgba(200,220,170,.6)', -w * .3);
  }

  function sombraBase(c, x, y, w) {
    const g = c.createRadialGradient(x, y, 2, x, y, w);
    g.addColorStop(0, 'rgba(25,15,5,.45)'); g.addColorStop(1, 'rgba(25,15,5,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x + w * .3, y, w, w * .18, 0, 0, 7); c.fill();
  }

  /* ---------- elementos das pistas ---------- */
  const E = {
    placa(c, r, x, y) {
      const w = W * .36, h = H * .3, top = y - h * .32;
      // pórtico de madeira
      [x - w * .62, x + w * .62].forEach(px => {
        const g = c.createLinearGradient(px - 22, 0, px + 22, 0);
        g.addColorStop(0, '#4a3220'); g.addColorStop(.5, '#7b5838'); g.addColorStop(1, '#3a2717');
        c.fillStyle = g; c.fillRect(px - 22, top - H * .2, 44, H * .82);
      });
      c.fillStyle = '#5b3f27'; c.fillRect(x - w * .72, top - H * .22, w * 1.44, 46);
      c.fillStyle = '#e9dcc0'; c.font = 'bold 30px Georgia,serif'; c.textAlign = 'center';
      c.fillText('CENTRO DE EDUCAÇÃO AMBIENTAL FAZENDA URUÇU', x, top - H * .22 + 33);
      // placa
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - w / 2 + 10, top + 12, w, h);
      c.fillStyle = '#f4f1e8'; c.fillRect(x - w / 2, top, w, h);
      c.fillStyle = '#2f6a3a'; c.fillRect(x - w / 2, top, w, h * .2);
      c.fillStyle = '#fff'; c.font = 'bold 44px Arial,sans-serif'; c.fillText('RESERVA LEGAL', x, top + h * .14);
      c.fillStyle = '#333'; c.font = '22px Arial,sans-serif';
      c.fillText('Área protegida — Lei nº 12.651/2012 (Código Florestal)', x, top + h * .3);
      c.fillText('Crimes ambientais — Lei nº 9.605/1998', x, top + h * .38);
      c.strokeStyle = '#2f6a3a'; c.lineWidth = 6; c.strokeRect(x - w / 2, top, w, h);
      // sujeira e desbotamento
      for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(110,80,40,${r() * .06})`; c.fillRect(x - w / 2 + r() * w, top + r() * h, 2 + r() * 14, 1 + r() * 4); }
    },
    _icone(c, x, y, desenha) {
      const rr = H * .042;
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill();
      c.save(); c.translate(x, y); c.fillStyle = '#222'; c.strokeStyle = '#222'; c.lineWidth = 5; desenha(rr); c.restore();
      c.strokeStyle = '#c62828'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, rr, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(x - rr * .7, y - rr * .7); c.lineTo(x + rr * .7, y + rr * .7); c.stroke();
    },
    fogo(c, r, x, y) { E._icone(c, x, y, k => { c.beginPath(); c.moveTo(0, k * .6); c.bezierCurveTo(-k * .6, k * .5, -k * .4, -k * .1, 0, -k * .6); c.bezierCurveTo(k * .4, -k * .1, k * .6, k * .5, 0, k * .6); c.fill(); }); },
    caca(c, r, x, y) { E._icone(c, x, y, k => { c.beginPath(); c.ellipse(-k * .1, 0, k * .45, k * .22, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(k * .3, 0); c.lineTo(k * .6, -k * .25); c.lineTo(k * .6, k * .25); c.fill(); }); },
    machado(c, r, x, y) { E._icone(c, x, y, k => { c.fillRect(-k * .1, -k * .1, k * .2, k * .6); c.beginPath(); c.arc(0, -k * .3, k * .32, 0, 7); c.fill(); }); },
    acesso(c, r, x, y) { E._icone(c, x, y, k => { c.beginPath(); c.arc(0, -k * .45, k * .14, 0, 7); c.fill(); c.beginPath(); c.moveTo(0, -k * .3); c.lineTo(0, k * .15); c.lineTo(-k * .25, k * .55); c.moveTo(0, k * .15); c.lineTo(k * .25, k * .55); c.moveTo(-k * .3, -k * .1); c.lineTo(k * .3, -k * .05); c.stroke(); }); },

    mandacaru(c, r, x, y) {
      const h = H * .62, w = 46, base = y + h * .45;
      sombraBase(c, x, base, 90);
      coluna(c, [[x, base], [x, base - h]], w);
      coluna(c, [[x, base - h * .42], [x - 70, base - h * .42], [x - 70, base - h * .82]], w * .8);
      coluna(c, [[x, base - h * .55], [x + 76, base - h * .55], [x + 76, base - h * .9]], w * .8);
      coluna(c, [[x, base - h * .28], [x + 58, base - h * .28], [x + 58, base - h * .52]], w * .7);
      c.fillStyle = 'rgba(245,240,225,.9)'; c.beginPath(); c.arc(x - 70, base - h * .84, 12, 0, 7); c.fill();
    },
    xiquexique(c, r, x, y) {
      pedra(c, r, x, y + 50, 210, 90);
      for (let i = 0; i < 6; i++) {
        const dx = (i - 2.5) * 50, sx = x + dx * .5, sy = y + 10;
        coluna(c, [[sx, sy], [sx + dx * .9, sy - 14], [sx + dx * 1.2, sy - 70 - r() * 60]], 20);
      }
    },
    juazeiro(c, r, x, y) {
      const base = y + H * .3;
      sombraBase(c, x, base, 160);
      arvore(c, r, x, base, H * .9, { tronco: '#5d5048', folha: 'rgba(40,85,35,A)', dens: 16, prof: 6 });
    },
    umbuzeiro(c, r, x, y) {
      const base = y + H * .2;
      sombraBase(c, x, base, 220);
      c.strokeStyle = '#6a5a4c'; c.lineCap = 'round';
      for (let i = 0; i < 7; i++) galho(c, r, x, base, H * .14, -Math.PI / 2 + (i - 3) * .32, 18, 5, 'rgba(78,105,48,A)', 18);
    },
    tatu(c, r, x, y) {
      c.fillStyle = '#9a7650'; c.beginPath(); c.ellipse(x, y - 6, 120, 36, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#1d130a'; c.beginPath(); c.ellipse(x, y + 4, 54, 26, 0, 0, 7); c.fill();
      for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(40,25,10,.55)'; const px = x + 80 + i * 34, py = y + 40 + (i % 2) * 18; c.beginPath(); c.ellipse(px, py, 7, 10, .4, 0, 7); c.fill(); }
    },
    prea(c, r, x, y) {
      arvore(c, r, x - 60, y + 30, H * .3, { tronco: '#6e6155', folha: 'rgba(85,100,48,A)', dens: 16, prof: 5 });
      c.fillStyle = '#7a6448'; c.beginPath(); c.ellipse(x + 40, y + 20, 40, 22, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(x + 74, y + 12, 18, 14, 0, 0, 7); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.arc(x + 80, y + 8, 3, 0, 7); c.fill();
      c.fillStyle = 'rgba(30,20,10,.3)'; c.beginPath(); c.ellipse(x + 40, y + 42, 46, 6, 0, 0, 7); c.fill();
    },
    nascente(c, r, x, y) {
      const g = c.createLinearGradient(0, y - 60, 0, y + 60);
      g.addColorStop(0, '#9dbfcf'); g.addColorStop(1, '#2d4a48');
      c.fillStyle = '#3a3220'; c.beginPath(); c.ellipse(x, y, 330, 95, 0, 0, 7); c.fill();
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 300, 78, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
      for (let k = 1; k < 4; k++) { c.beginPath(); c.ellipse(x - 40, y + 6, 26 * k, 8 * k, 0, 0, 7); c.stroke(); }
      for (let i = 0; i < 14; i++) pedra(c, r, x + Math.cos(i / 14 * 6.28) * 320, y + Math.sin(i / 14 * 6.28) * 92 + 10, 22 + r() * 22, 14 + r() * 10);
    },
    craibeira(c, r, x, y) {
      arvore(c, r, x, y + H * .3, H * .62, { tronco: '#6b5d4d', folha: 'rgba(235,190,30,A)', dens: 14, prof: 6 });
    },
    ninho(c, r, x, y) {
      const g = c.createLinearGradient(x - 120, 0, x + 120, 0);
      g.addColorStop(0, '#3a2f25'); g.addColorStop(.45, '#7a6a58'); g.addColorStop(1, '#2c241c');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - 110, H); c.lineTo(x - 90, 0); c.lineTo(x + 80, 0); c.lineTo(x + 120, H); c.fill();
      for (let i = 0; i < 60; i++) { c.strokeStyle = 'rgba(30,20,12,.35)'; c.lineWidth = 2; c.beginPath(); const lx = x - 90 + r() * 180; c.moveTo(lx, r() * H); c.lineTo(lx + (r() - .5) * 6, r() * H); c.stroke(); }
      c.fillStyle = '#5a3d22'; c.beginPath(); c.ellipse(x, y, 34, 44, 0, 0, 7); c.fill();
      c.strokeStyle = '#8a6a44'; c.lineWidth = 3;
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; c.beginPath(); c.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 12); c.lineTo(x + Math.cos(a) * 32, y + Math.sin(a) * 42); c.stroke(); }
      c.fillStyle = '#0d0905'; c.beginPath(); c.ellipse(x, y + 2, 8, 10, 0, 0, 7); c.fill();
    },
    abelha(c, r, x, y) {
      arvore(c, r, x, y + 140, H * .45, { tronco: '#5d5a3c', folha: 'rgba(60,110,40,A)', dens: 18, prof: 5 });
      for (let i = 0; i < 14; i++) { c.fillStyle = r() < .5 ? '#f3e7f1' : '#e9a6c6'; c.beginPath(); c.arc(x + (r() - .5) * 140, y + (r() - .5) * 90, 9, 0, 7); c.fill(); }
      c.fillStyle = '#7a4a12'; c.beginPath(); c.ellipse(x, y, 11, 7, .3, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x - 4, y - 8, 9, 4, -.6, 0, 7); c.fill();
    },
    serapilheira(c, r, x, y) {
      for (let i = 0; i < 700; i++) {
        const a = r() * 6.28, d = Math.sqrt(r()) * 230;
        c.fillStyle = ['#8a5a2a', '#b07a3a', '#6a4a22', '#c39a5a', '#5a6a30'][(r() * 5) | 0];
        c.beginPath(); c.ellipse(x + Math.cos(a) * d * 1.4, y + Math.sin(a) * d * .45, 10 + r() * 10, 4 + r() * 4, r() * 3, 0, 7); c.fill();
      }
    },
    sombrite(c, r, x, y) {
      const top = y - H * .1, bot = y + H * .1;
      c.fillStyle = 'rgba(15,22,15,.78)';
      c.beginPath(); c.moveTo(W * .04, top); c.lineTo(W * .96, top - 40); c.lineTo(W * .96, bot); c.lineTo(W * .04, bot + 30); c.fill();
      c.strokeStyle = 'rgba(120,140,110,.25)'; c.lineWidth = 1;
      for (let i = 0; i < 260; i++) { const xx = W * .04 + i * 6.6; c.beginPath(); c.moveTo(xx, top - i * .15); c.lineTo(xx, bot + 30 - i * .11); c.stroke(); }
      c.fillStyle = '#5a4632';
      for (let i = 0; i < 7; i++) c.fillRect(W * .05 + i * W * .15, bot, 14, H * .55);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, bot + 30, W, H * .3);
    },
    _mudas(c, r, x, y, n, alt) {
      for (let i = 0; i < n; i++) {
        const px = x + ((i % 9) - 4) * 30 + (r() - .5) * 8, py = y + Math.floor(i / 9) * 26;
        c.fillStyle = '#151513'; c.fillRect(px - 9, py - 16, 18, 22);
        c.strokeStyle = '#4e7a32'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py - 16); c.lineTo(px, py - 16 - alt); c.stroke();
        for (let k = 0; k < 4; k++) { c.fillStyle = `rgba(${80 + r() * 40},${130 + r() * 40},60,.9)`; c.beginPath(); c.ellipse(px + (r() - .5) * 18, py - 16 - alt * (.4 + r() * .6), 7, 3, r() * 3, 0, 7); c.fill(); }
      }
    },
    muda(c, r, x, y) { E._mudas(c, r, x, y - 20, 36, 48); },
    tubete(c, r, x, y) {
      c.fillStyle = '#3a3a36'; c.fillRect(x - 150, y - 6, 300, 20);
      for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) {
        const px = x - 140 + i * 21, py = y - 8 + j * 10;
        c.fillStyle = '#222'; c.beginPath(); c.arc(px, py, 7, 0, 7); c.fill();
        c.fillStyle = '#6aa040'; c.beginPath(); c.ellipse(px, py - 10, 5, 2.5, .5, 0, 7); c.fill();
      }
      c.fillStyle = '#4a3a2a'; c.fillRect(x - 150, y + 14, 8, 70); c.fillRect(x + 142, y + 14, 8, 70);
    },
    semente(c, r, x, y) {
      c.fillStyle = '#7a5a38'; c.fillRect(x - 160, y - 4, 320, 22);
      c.fillStyle = '#4e3a24'; c.fillRect(x - 150, y + 18, 12, 90); c.fillRect(x + 138, y + 18, 12, 90);
      for (let i = 0; i < 12; i++) {
        c.save(); c.translate(x - 130 + r() * 260, y - 8 - r() * 6); c.rotate((r() - .5) * .8);
        c.fillStyle = '#6b3f1c'; c.fillRect(-36, -5, 72, 10); c.restore();
      }
      for (let i = 0; i < 20; i++) { c.fillStyle = '#9b6a3a'; c.beginPath(); c.ellipse(x - 120 + r() * 240, y - 4, 6, 5, 0, 0, 7); c.fill(); }
    },
    placarest(c, r, x, y) {
      c.fillStyle = '#5a4026'; c.fillRect(x - 6, y - 10, 12, 140);
      c.fillStyle = '#efe7d2'; c.fillRect(x - 70, y - 70, 140, 64);
      c.strokeStyle = '#2f6a3a'; c.lineWidth = 4; c.strokeRect(x - 70, y - 70, 140, 64);
      c.fillStyle = '#2f6a3a'; c.font = 'bold 16px Arial'; c.textAlign = 'center';
      c.fillText('ÁREA EM', x, y - 46); c.fillText('RESTAURAÇÃO', x, y - 26);
      E._mudas(c, r, x + 40, y + 120, 9, 34);
    }
  };

  /* ordem de pintura: elementos grandes ao fundo primeiro */
  const ORDEM = ['ninho', 'sombrite', 'craibeira', 'juazeiro', 'umbuzeiro', 'mandacaru', 'placa', 'fogo', 'caca', 'machado', 'acesso',
    'nascente', 'xiquexique', 'abelha', 'muda', 'tubete', 'semente', 'placarest', 'prea', 'tatu', 'serapilheira'];

  function gerar(est, idx) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const r = rng(1234 + idx * 77);
    const t = TONS[est.cenaProvisoria] || TONS.caatinga;
    const hz = H * t.horiz;

    // fundo desenhado à parte e desfocado UMA vez (profundidade de campo)
    const fundo = document.createElement('canvas'); fundo.width = W; fundo.height = H;
    const f = fundo.getContext('2d');
    ceu(f, t, est.luz || { x: 70, y: 0 });
    serra(f, r, hz - 70, 60, 'rgba(120,135,140,.55)');
    serra(f, r, hz - 25, 40, 'rgba(110,115,95,.75)');
    faixaMata(f, r, t, hz - 10, 60, H * .22, { tronco: 'rgba(120,112,100,.8)', folha: 'rgba(100,120,70,A)', dens: 4, prof: 4 });
    c.filter = 'blur(3px)'; c.drawImage(fundo, 0, 0); c.filter = 'none';
    chao(c, r, t);
    faixaMata(c, r, t, hz + 30, est.cenaProvisoria === 'agua' ? 30 : 14, H * .42, { tronco: '#7d7468', folha: 'rgba(95,115,60,A)', dens: est.cenaProvisoria === 'agua' ? 10 : 6, prof: 5 });
    if (est.cenaProvisoria === 'caatinga') { pedra(c, r, W * .1, H * .9, 160, 70); }

    const pistas = est.pistas.slice().sort((a, b) => ORDEM.indexOf(a.esboco) - ORDEM.indexOf(b.esboco));
    pistas.forEach(p => { const f = E[p.esboco]; if (f) f(c, r, W * p.x / 100, H * p.y / 100); });

    // névoa quente perto do horizonte + luz geral
    const n = c.createLinearGradient(0, hz - 140, 0, hz + 160);
    n.addColorStop(0, 'rgba(250,235,205,0)'); n.addColorStop(.5, 'rgba(250,235,205,.28)'); n.addColorStop(1, 'rgba(250,235,205,0)');
    c.fillStyle = n; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'soft-light';
    c.fillStyle = 'rgba(255,200,120,.35)'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    return new Promise(ok => cv.toBlob(b => ok(URL.createObjectURL(b)), 'image/jpeg', .86));
  }

  return { gerar };
})();
