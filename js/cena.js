/* =====================================================================
   Cena — exploração point-and-click sobre a fotografia.
   · foto em "cover" mantendo a proporção real (hotspots presos à foto)
   · paralaxe suave com o mouse; arrastar para olhar ao redor no toque
   · raios de sol, poeira em suspensão, grão de filme e vinheta
   · minimapa aéreo (drone) com as 4 estações
   ===================================================================== */
const Cena = (() => {
  const $ = (id) => document.getElementById(id);
  const fontes = [];            // por estação: { src, ratio, provisoria }
  const miniaturas = {};        // por pista: blob URL 360x360
  const miniVistas = {};        // por vista de estação: blob URL 200px (botões de ângulo)
  const faixas = {};            // por estação: faixa larga 900px para a abertura no diário
  const REDUZ = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let atual = -1, ratio = 1.5, pan = { x: 0, y: 0 }, alvo = { x: 0, y: 0 }, caixa = { w: 0, h: 0 };
  let calibrar = false, aoColetar = null, pausado = false, vistaAtual = null;   // null = vista principal

  /* ---------- carregamento das fotos (com fallback pintado) ---------- */
  const promessas = [];
  function carregarFonte(i) {
    if (promessas[i]) return promessas[i];
    const est = TRILHA_CONFIG.estacoes[i];
    return promessas[i] = new Promise((ok) => {
      const img = new Image();
      img.onload = () => { fontes[i] = { src: est.foto, ratio: img.naturalWidth / img.naturalHeight, provisoria: false }; ok(fontes[i]); };
      img.onerror = () => Pintor.gerar(est, i).then(src => { fontes[i] = { src, ratio: 1.5, provisoria: true }; ok(fontes[i]); });
      img.src = est.foto;
    });
  }

  /* ---------- layout em cover ---------- */
  function layout() {
    const p = $('palco').getBoundingClientRect();
    const w = Math.max(p.width, p.height * ratio) * 1.08;
    caixa = { w, h: w / ratio, pw: p.width, ph: p.height };
    const fc = $('fotoCaixa');
    fc.style.width = w + 'px'; fc.style.height = caixa.h + 'px';
    aplicarPan();
  }
  function limitesPan() { return { x: Math.max(0, (caixa.w - caixa.pw) / 2), y: Math.max(0, (caixa.h - caixa.ph) / 2) }; }
  function aplicarPan() {
    const L = limitesPan();
    pan.x = Math.max(-L.x, Math.min(L.x, pan.x)); pan.y = Math.max(-L.y, Math.min(L.y, pan.y));
    const x = (caixa.pw - caixa.w) / 2 + pan.x, y = (caixa.ph - caixa.h) / 2 + pan.y;
    $('fotoCaixa').style.transform = `translate3d(${x}px,${y}px,0)`;
    $('raios').style.transform = `translate3d(${-pan.x * .25}px,${-pan.y * .25}px,0)`;
  }

  /* paralaxe com o mouse (desktop) */
  function seguirMouse(e) {
    if (e.pointerType !== 'mouse' || arrasto || REDUZ) return;
    const p = $('palco').getBoundingClientRect(), L = limitesPan();
    alvo.x = -((e.clientX - p.left) / p.width - .5) * 2 * L.x * .9;
    alvo.y = -((e.clientY - p.top) / p.height - .5) * 2 * L.y * .9;
  }
  function animarPan() {
    if (!arrasto) { pan.x += (alvo.x - pan.x) * .06; pan.y += (alvo.y - pan.y) * .06; aplicarPan(); }
    requestAnimationFrame(animarPan);
  }

  /* arrastar para olhar ao redor (toque) */
  let arrasto = null;
  function iniciarArrasto(e) {
    if (e.pointerType === 'mouse' || e.target.closest('.hotspot')) return;
    arrasto = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  }
  function moverArrasto(e) {
    if (!arrasto) return;
    pan.x = arrasto.px + (e.clientX - arrasto.x); pan.y = arrasto.py + (e.clientY - arrasto.y);
    alvo.x = pan.x; alvo.y = pan.y; aplicarPan();
  }

  /* ---------- hotspots ---------- */
  function desenharHotspots() {
    const est = TRILHA_CONFIG.estacoes[atual];
    const daVista = est.pistas.filter(p => (p.vista || null) === vistaAtual);
    $('hotspots').innerHTML = daVista.map((p, n) => {
      const ok = Estado.achou(p.id);
      return `<button class="hotspot${ok ? ' achado' : ''}" data-id="${p.id}" style="left:${p.x}%;top:${p.y}%"
        aria-label="${ok ? 'Pista registrada: ' + p.nome : `Examinar ponto ${n + 1} de ${daVista.length}`}">
        <span class="mira"><i></i><i></i><i></i><i></i></span><span class="brilho"></span>${ok ? '<span class="tacha" aria-hidden="true"></span>' : ''}
        ${calibrar ? `<span class="rotulo">${p.id} · ${p.x}% / ${p.y}%</span>` : ''}</button>`;
    }).join('');
  }

  function clicarHotspot(btn) {
    const est = TRILHA_CONFIG.estacoes[atual];
    const p = est.pistas.find(q => q.id === btn.dataset.id);
    if (!p) return;
    if (Estado.achou(p.id)) { aoColetar && aoColetar(p, est, btn, true); return; }
    abrirLupa(p, est, btn);
  }

  /* ---------- lupa de inspeção + identificação (estilo Strange Horticulture) ---------- */
  let lupaAtual = null;
  const hash = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  /* 3 alternativas parecidas: a certa + 2 confundíveis, descritas só pelo traço visível (estilo Strange Horticulture) */
  function alternativas(p) {
    const ops = [{ id: p.id, nome: p.nome, traco: p.traco || p.dica }].concat((p.parecidos || []).map((t, i) => {
      const [nome, traco] = t.split('|'); return { id: 'x' + i, nome, traco };
    }));
    return ops.sort((a, b) => hash(p.id + 'o' + a.id) - hash(p.id + 'o' + b.id));
  }

  function abrirLupa(p, est, btn) {
    const lupa = $('lupa'), palco = $('palco').getBoundingClientRect(), fc = $('fotoCaixa').getBoundingClientRect();
    const tam = innerWidth <= 640 ? 200 : 260, Z = 2.8;
    const bw = fc.width * Z, bh = fc.height * Z;
    const lente = lupa.querySelector('.lupa-lente');
    lente.style.backgroundImage = `url('${$('fotoImg').src}')`;
    lente.style.backgroundSize = `${bw}px ${bh}px`;
    lente.style.backgroundPosition = `${tam / 2 - 10 - bw * p.x / 100}px ${tam / 2 - 10 - bh * p.y / 100}px`;
    lupa.querySelector('small').textContent = `Evidência de ${p.categoria.toLowerCase()} · o que é isto?`;
    lupa.querySelector('.lupa-dica').textContent = 'Qual descrição confere com o que a lente mostra?';
    lupa.querySelector('.lupa-dica').classList.remove('erro');
    lupa.querySelector('.lupa-opcoes').innerHTML = alternativas(p).map(q =>
      `<button class="lupa-op" data-id="${q.id}"><b>${q.nome}</b><span>${q.traco}</span></button>`).join('');
    const hx = fc.left + fc.width * p.x / 100 - palco.left, hy = fc.top + fc.height * p.y / 100 - palco.top;
    const larg = innerWidth <= 640 ? Math.min(340, palco.width - 16) : 340;
    lupa.style.width = larg + 'px';
    lupa.style.left = Math.max(larg / 2 + 8, Math.min(palco.width - larg / 2 - 8, hx)) + 'px';
    lupa.hidden = false; Som.folha(true);
    document.body.classList.add('lupa-aberta');
    // mede a altura real e mantém a lupa entre a barra do topo e a navegação
    const alt = lupa.offsetHeight, topo = 62, base = palco.height - (innerWidth <= 640 ? 8 : 74);
    const k = Math.min(1, (base - topo) / alt);
    lupa.style.setProperty('--k', k.toFixed(3));
    lupa.style.top = Math.max(topo + alt * k / 2, Math.min(base - alt * k / 2, hy)) + 'px';
    lupaAtual = { p, est, btn, erros: 0 };
    lupa.querySelector('.lupa-op').focus();
  }
  function fecharLupa() { $('lupa').hidden = true; lupaAtual = null; document.body.classList.remove('lupa-aberta'); }

  function escolherLupa(op) {
    if (!lupaAtual || op.disabled) return;
    const { p } = lupaAtual;
    if (op.dataset.id === p.id) {
      Estado.identificou(p.id, lupaAtual.erros === 0);
      op.classList.add('certa');
      setTimeout(registrarLupa, 450);
      return;
    }
    lupaAtual.erros++; Estado.errouId(); Som.risco();
    op.disabled = true; op.classList.add('errada');
    const d = $('lupa').querySelector('.lupa-dica');
    d.textContent = `Não confere com o que a lente mostra. Observe de novo: ${p.dica}.`;
    d.classList.add('erro');
  }
  function registrarLupa() {
    if (!lupaAtual) return;
    const { p, est, btn } = lupaAtual; fecharLupa();
    btn.classList.add('focando');
    Som.obturador();
    const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
    setTimeout(() => { aoColetar && aoColetar(p, est, btn, false); desenharHotspots(); }, 380);
  }

  /* calibração: clique na foto mostra x% / y% */
  function clicarFoto(e) {
    if (!calibrar || e.target.closest('.hotspot')) return;
    const r = $('fotoCaixa').getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width * 100).toFixed(1), y = ((e.clientY - r.top) / r.height * 100).toFixed(1);
    const txt = `x: ${x}, y: ${y}`;
    const box = $('coords'); box.textContent = txt + '  (copiado)'; box.hidden = false;
    box.style.left = e.clientX + 'px'; box.style.top = e.clientY + 'px';
    try { navigator.clipboard.writeText(txt).catch(() => {}); } catch (_) {}
  }

  /* ---------- poeira em suspensão ---------- */
  const poeira = [];
  function iniciarPoeira() {
    const cv = $('poeira'), c = cv.getContext('2d');
    const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tam = () => { cv.width = cv.clientWidth * devicePixelRatio; cv.height = cv.clientHeight * devicePixelRatio; };
    tam(); addEventListener('resize', tam);
    for (let i = 0; i < (reduz ? 20 : 90); i++) poeira.push({ x: Math.random(), y: Math.random(), r: .4 + Math.random() * 1.8, vx: (Math.random() - .3) * .00012, vy: (Math.random() - .6) * .0001, f: Math.random() * 6 });
    const passo = (t) => {
      if (!pausado) {
        c.clearRect(0, 0, cv.width, cv.height);
        const luz = (TRILHA_CONFIG.estacoes[atual] || {}).luz || { x: 70, y: 0 };
        for (const p of poeira) {
          if (!reduz) { p.x += p.vx + Math.sin(t / 2000 + p.f) * .00008; p.y += p.vy; }
          if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0; if (p.y < 0) p.y = 1; if (p.y > 1) p.y = 0;
          const d = Math.hypot(p.x - luz.x / 100, (p.y - luz.y / 100) * .7);
          const a = Math.max(.05, .7 - d) * (.6 + .4 * Math.sin(t / 700 + p.f));
          c.fillStyle = `rgba(255,244,214,${a})`;
          c.beginPath(); c.arc(p.x * cv.width, p.y * cv.height, p.r * devicePixelRatio, 0, 7); c.fill();
        }
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  /* ---------- minimapa aéreo ---------- */
  function desenharMinimapa() {
    const ests = TRILHA_CONFIG.estacoes;
    const caminho = ests.map((e, i) => (i ? 'L' : 'M') + e.mapa.x + ' ' + e.mapa.y * .65).join(' ');
    $('minimapa').innerHTML = `
      <div class="mm-img"><img src="${TRILHA_CONFIG.drone.imagem}" alt="" onerror="this.remove()"></div>
      <svg viewBox="0 0 100 65" preserveAspectRatio="none" class="mm-svg" aria-hidden="true">
        <defs><filter id="mmTex"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="4" seed="7"/>
          <feColorMatrix values="0 0 0 0 .32  0 0 0 0 .38  0 0 0 0 .2  0 0 0 -1.6 1.25"/></filter></defs>
        <rect width="100" height="65" fill="#8b7a55" class="mm-base"/><rect width="100" height="65" filter="url(#mmTex)" class="mm-base"/>
        <path d="${caminho}" fill="none" stroke="#f5ead2" stroke-width=".9" stroke-dasharray="2 1.4"/>
      </svg>
      ${ests.map((e, i) => `<button class="mm-pino${i === atual ? ' atual' : ''}${Estado.diagnosticado(e.id) ? ' ok' : ''}" data-i="${i}"
        style="left:${e.mapa.x}%;top:${e.mapa.y}%" aria-label="Ir para estação ${e.numero}: ${e.nome}">${e.numero}</button>`).join('')}
      <figcaption>${TRILHA_CONFIG.drone.legenda}</figcaption>`;
  }

  /* ---------- API ---------- */
  return {
    fontes, carregarFonte,
    get atual() { return atual; },
    set pausado(v) { pausado = v; },
    init(cb) {
      aoColetar = cb;
      const palco = $('palco');
      palco.addEventListener('pointermove', (e) => { seguirMouse(e); moverArrasto(e); });
      palco.addEventListener('pointerdown', iniciarArrasto);
      addEventListener('pointerup', () => { arrasto = null; });
      $('hotspots').addEventListener('click', (e) => { const b = e.target.closest('.hotspot'); if (b) clicarHotspot(b); });
      $('fotoCaixa').addEventListener('click', clicarFoto);
      $('lupa').addEventListener('click', (e) => {
        const op = e.target.closest('.lupa-op');
        if (op) escolherLupa(op);
        else if (e.target.closest('.btn-voltar')) fecharLupa();
      });
      $('minimapa').addEventListener('click', (e) => {
        const b = e.target.closest('.mm-pino');
        if (b) Jogo.irPara(+b.dataset.i); else Jogo.abrirMapa();
      });
      new ResizeObserver(layout).observe(palco);
      iniciarPoeira(); requestAnimationFrame(animarPan);
      // pré-carrega as demais estações em sequência (para as polaroids do diário)
      return TRILHA_CONFIG.estacoes.reduce((p, _, i) => p.then(() => carregarFonte(i)), carregarFonte(Estado.estacao || 0));
    },
    async mostrar(i) {
      const f = await carregarFonte(i);
      const est = TRILHA_CONFIG.estacoes[i];
      const img = $('fotoImg');
      $('palco').classList.add('trocando');
      await new Promise(r => setTimeout(r, atual === -1 ? 0 : 350));
      atual = i; ratio = f.ratio;
      img.src = f.src; img.alt = est.nome;
      pan = { x: 0, y: 0 }; alvo = { x: 0, y: 0 };
      fecharLupa(); vistaAtual = null; $('anguloAviso').hidden = true;
      layout(); desenharHotspots(); desenharMinimapa();
      Estado.visitar(est.id);
      document.documentElement.style.setProperty('--lx', est.luz.x + '%');
      document.documentElement.style.setProperty('--ly', est.luz.y + '%');
      $('avisoPh').hidden = !f.provisoria;
      $('palco').classList.remove('trocando');
    },
    atualizar() { if (atual >= 0) { desenharHotspots(); desenharMinimapa(); } },
    fecharLupa() { if ($('lupa').hidden) return false; fecharLupa(); return true; },

    /* ângulos do trecho: vista principal + closes reais do acervo ligados às pistas */
    angulos(i) {
      const est = TRILHA_CONFIG.estacoes[i], vistos = new Set(), lista = [{ rot: 'Vista principal', src: null }];
      est.pistas.forEach(p => {
        const src = p.vista || p.foto;
        if (!src || vistos.has(src)) return;
        vistos.add(src);
        lista.push({ rot: 'Detalhe ' + lista.length, src });
      });
      // marca os ângulos que ainda escondem pistas
      lista.forEach(a => {
        const daVista = est.pistas.filter(p => (p.vista || null) === a.src);
        a.total = daVista.length; a.achadas = daVista.filter(p => Estado.achou(p.id)).length;
        a.falta = a.achadas < a.total;
        a.thumb = miniVistas[i + '|' + (a.src || '')] || null;
      });
      return lista;
    },
    get vista() { return vistaAtual; },
    async mostrarAngulo(src) {
      const img = $('fotoImg'), f = await carregarFonte(atual);
      const alvoSrc = src || f.src;
      if (src) await new Promise(ok => { const t = new Image(); t.onload = () => { ratio = t.naturalWidth / t.naturalHeight; ok(); }; t.onerror = ok; t.src = src; });
      else ratio = f.ratio;
      fecharLupa();
      $('palco').classList.add('trocando');
      await new Promise(r => setTimeout(r, 250));
      img.src = alvoSrc; pan = { x: 0, y: 0 }; alvo = { x: 0, y: 0 }; layout();
      vistaAtual = src || null; desenharHotspots();
      const est = TRILHA_CONFIG.estacoes[atual];
      const temPista = src && est.pistas.some(p => p.vista === src);
      const av = $('anguloAviso'); av.hidden = !src;
      if (src) av.textContent = 'Foto de detalhe' + (temPista ? '' : ' · sem pistas nesta foto');
      $('palco').classList.remove('trocando');
    },

    /* binóculo: pulso aproximado na direção de uma pista não encontrada */
    binoculo() {
      const est = TRILHA_CONFIG.estacoes[atual];
      const faltaTodas = est.pistas.filter(p => !Estado.achou(p.id));
      if (!faltaTodas.length) return false;
      const falta = faltaTodas.filter(p => (p.vista || null) === vistaAtual);
      if (!falta.length) return 'outro-angulo';
      const p = falta[Math.floor(Math.random() * falta.length)];
      const jit = () => (Math.random() - .5) * 10;
      const x = Math.max(4, Math.min(96, p.x + jit())), y = Math.max(4, Math.min(96, p.y + jit()));
      // gira a "cabeça" na direção da pista
      const L = limitesPan();
      alvo.x = Math.max(-L.x, Math.min(L.x, (.5 - x / 100) * caixa.w));
      alvo.y = Math.max(-L.y, Math.min(L.y, (.5 - y / 100) * caixa.h));
      const el = document.createElement('div');
      el.className = 'pulso-binoculo'; el.style.left = x + '%'; el.style.top = y + '%';
      $('fotoCaixa').appendChild(el);
      setTimeout(() => el.remove(), 4400);
      return true;
    },
    alternarCalibrar() { calibrar = !calibrar; $('palco').classList.toggle('calibrando', calibrar); $('coords').hidden = true; desenharHotspots(); return calibrar; },

    /* gera miniaturas (360 px) de cada pista: o diário nunca decodifica a foto grande */
    async gerarMiniaturas() {
      const cache = {};
      const carregar = (src) => cache[src] || (cache[src] = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }));
      for (const [ei, est] of TRILHA_CONFIG.estacoes.entries()) {
        const f = await carregarFonte(ei);
        // faixa panorâmica para a página de abertura da estação no diário
        { const img = await carregar(f.src); if (img) {
          const W = img.naturalWidth, H = img.naturalHeight, h = W * 150 / 470, sy = Math.max(0, Math.min(H - h, H * .35 - h / 2));
          const cv = document.createElement('canvas'); cv.width = 900; cv.height = Math.round(900 * 150 / 470);
          cv.getContext('2d').drawImage(img, 0, sy, W, h, 0, 0, cv.width, cv.height);
          faixas[ei] = await new Promise(ok => cv.toBlob(b => ok(b ? URL.createObjectURL(b) : null), 'image/jpeg', .82)); } }
        // miniaturas das vistas (principal + detalhes) para os botões de ângulo
        for (const src of [null, ...new Set(est.pistas.map(p => p.vista || p.foto).filter(Boolean))]) {
          const img = await carregar(src || f.src); if (!img) continue;
          const cv = document.createElement('canvas'); cv.width = 200; cv.height = Math.round(200 * img.naturalHeight / img.naturalWidth);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          miniVistas[ei + '|' + (src || '')] = await new Promise(ok => cv.toBlob(b => ok(b ? URL.createObjectURL(b) : null), 'image/jpeg', .8));
        }
        for (const p of est.pistas) {
          const img = await carregar(p.foto || f.src); if (!img) continue;
          const W = img.naturalWidth, H = img.naturalHeight;
          let lado, sx, sy;
          if (p.foto) { lado = Math.min(W, H); sx = (W - lado) / 2; sy = (H - lado) / 2; }
          else {
            lado = Math.min(W / (p.zoom || 3), H);
            sx = Math.max(0, Math.min(W - lado, W * p.x / 100 - lado / 2));
            sy = Math.max(0, Math.min(H - lado, H * p.y / 100 - lado / 2));
          }
          const cv = document.createElement('canvas'); cv.width = cv.height = 360;
          cv.getContext('2d').drawImage(img, sx, sy, lado, lado, 0, 0, 360, 360);
          miniaturas[p.id] = await new Promise(ok => cv.toBlob(b => ok(b ? URL.createObjectURL(b) : null), 'image/jpeg', .85));
        }
      }
    },

    faixa: (ei) => faixas[ei] || null,
    /* recorte da foto em torno da pista (para polaroids) */
    recorte(estIdx, pista, lado) {
      if (miniaturas[pista.id]) return `background-image:url('${miniaturas[pista.id]}');background-size:cover;background-position:center`;
      // pista com foto própria (close real do acervo): usa a foto inteira, centralizada
      if (pista.foto) return `background-image:url('${pista.foto}');background-size:cover;background-position:center`;
      const f = fontes[estIdx]; if (!f) return '';
      const z = pista.zoom || 3, bw = lado * z, bh = bw / f.ratio;
      let px = lado / 2 - pista.x / 100 * bw, py = lado / 2 - pista.y / 100 * bh;
      px = Math.min(0, Math.max(lado - bw, px)); py = Math.min(0, Math.max(lado - bh, py));
      return `background-image:url('${f.src}');background-size:${bw}px ${bh}px;background-position:${px}px ${py}px`;
    }
  };
})();
