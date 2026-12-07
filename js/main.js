/* =====================================================================
   Jogo — orquestra cena, diário, HUD, teclado e ajustes.
   ===================================================================== */
const Jogo = (() => {
  const $ = (id) => document.getElementById(id);
  const EST = () => TRILHA_CONFIG.estacoes;
  let estacao = 0, ultimaEstacaoColetada = null, toastT = null, anguloAtual = null, binocT = 0;
  const legRecolhida = {};

  function toast(html, ms) {
    const t = $('toast'); t.innerHTML = html; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 3200);
  }

  function hud() {
    const est = EST()[estacao];
    $('estacaoAtual').innerHTML = '';
    const n = EST().reduce((c, e) => c + e.pistas.filter(p => Estado.achou(p.id)).length, 0), tot = Estado.total();
    const diag = EST().filter(e => Estado.diagnosticado(e.id)).length;
    $('contador').innerHTML = `<b>${n}</b>/${tot} pistas · <b>${diag}</b>/${EST().length} trechos`;
    const novas = Estado.dados.novas.length;
    $('badge').textContent = novas || ''; $('badge').hidden = !novas;
    $('btnAnt').disabled = estacao === 0; $('btnProx').disabled = estacao === EST().length - 1;
    $('pontos').innerHTML = EST().map((e, i) => {
      const a = e.pistas.filter(p => Estado.achou(p.id)).length;
      return `<button class="ponto${i === estacao ? ' atual' : ''}${Estado.diagnosticado(e.id) ? ' ok' : ''}" data-i="${i}" aria-label="Estação ${e.numero}: ${a} de ${e.pistas.length} pistas">
        <i style="--p:${a / e.pistas.length}"></i>${e.numero}</button>`;
    }).join('');
    const ach = est.pistas.filter(p => Estado.achou(p.id)).length;
    const angs = Cena.angulos(estacao);
    if (legRecolhida[est.id] == null) legRecolhida[est.id] = innerWidth <= 640 && Estado.visitou(est.id);
    const rec = legRecolhida[est.id], completa = ach === est.pistas.length, feito = Estado.diagnosticado(est.id);
    const leg = $('legenda');
    leg.classList.toggle('recolhida', rec);
    leg.innerHTML = `<span class="clipe" aria-hidden="true"></span>
      <button class="leg-toggle" aria-expanded="${!rec}" aria-label="${rec ? 'Mostrar' : 'Recolher'} a descrição do trecho">${rec ? '▾' : '▴'}</button>
      <p class="leg-num">Estação ${est.numero} de ${EST().length}</p><h2>${est.nome}</h2>
      <p class="leg-intro">${est.intro}</p>
      <p class="prog">${completa ? (feito ? '✓ Trecho diagnosticado' : 'Todas as pistas coletadas') : `${ach} de ${est.pistas.length} pistas neste trecho`}</p>
      ${completa && !feito ? '<button class="btn-diag" id="btnDiagnosticar">Diagnosticar no diário ›</button>' : ''}
      <div class="legenda-acoes">
        ${angs.length > 1 ? `<div class="vistas" role="group" aria-label="Ângulos do trecho">${angs.map(a => `<button class="btn-angulo${(anguloAtual || null) === a.src ? ' ativo' : ''}${a.falta ? ' falta' : ''}" data-src="${a.src || ''}" aria-label="${a.rot}: ${a.achadas} de ${a.total} pistas"${a.thumb ? ` style="background-image:url('${a.thumb}')"` : ''}><small class="ang-n">${a.achadas}/${a.total}</small></button>`).join('')}</div>` : ''}
        <button id="btnBinoculo" ${completa ? 'disabled' : ''}>Binóculo</button>
      </div>`;
  }

  /* pista coletada na foto */
  function coletar(p, est, btn, jaTinha) {
    const ei = EST().indexOf(est);
    if (jaTinha) { toast(`<b>${p.nome}</b> já está no diário.`); return; }
    Estado.registrar(p.id); ultimaEstacaoColetada = ei;
    voarPolaroid(ei, p, btn);
    hud(); Diario.render(); Cena.atualizar();
    const falta = est.pistas.filter(q => !Estado.achou(q.id)).length;
    toast(`<span class="t-cat">${p.categoria}</span> <b>${p.nome}</b> registrada no diário${falta ? ` · faltam ${falta}` : ' · trecho completo! Abra o diário para diagnosticar.'}`, 3800);
  }

  function voarPolaroid(ei, p, btn) {
    const a = btn.getBoundingClientRect(), b = $('btnDiario').getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'voo polaroid'; el.innerHTML = `<div class="foto" style="${Cena.recorte(ei, p, 120)}"></div>`;
    el.style.left = (a.left + a.width / 2 - 66) + 'px'; el.style.top = (a.top + a.height / 2 - 76) + 'px';
    document.body.appendChild(el);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = el.animate([
      { transform: 'scale(.3) rotate(0deg)', opacity: 0 },
      { transform: 'scale(1.05) rotate(-4deg)', opacity: 1, offset: .25 },
      { transform: 'scale(1) rotate(-4deg)', opacity: 1, offset: .55 },
      { transform: `translate(${dx}px,${dy}px) scale(.15) rotate(12deg)`, opacity: .2 }
    ], { duration: 1500, easing: 'cubic-bezier(.5,0,.3,1)' });
    anim.onfinish = () => { el.remove(); $('btnDiario').classList.add('pulsa'); setTimeout(() => $('btnDiario').classList.remove('pulsa'), 700); };
  }

  /* diagnóstico por ligações: as 3 conferidas juntas */
  function ligar(estId) {
    const est = EST().find(e => e.id === estId);
    if (!est || Estado.diagnosticado(estId)) return;
    const sel = Estado.ligSel(estId);
    const certas = est.diagnostico.ligacoes.filter((l, i) => sel[i] === l.pista).length;
    if (certas === est.diagnostico.ligacoes.length) {
      Estado.diagnosticar(estId);
      Diario.render(); hud(); Cena.atualizar();
      const V = { descartado: 'descartado', confirmado: 'confirmado', pista: 'nova pista' };
      const sus = (est.suspeitas || []).map(x => `<b>${(MISTERIO.suspeitos.find(m => m.id === x.suspeito) || {}).nome}</b>: ${V[x.veredito]}`).join(' · ');
      toast(`Trecho diagnosticado! Quadro de suspeitos: ${sus}`, 5000);
      if (EST().every(e => Estado.diagnosticado(e.id))) setTimeout(() => toast('Todos os trechos diagnosticados. Aponte a causa e prove na <b>conclusão</b>, na aba Laudo.', 5500), 5200);
    } else {
      Estado.tentativaLig(estId, certas); Som.risco(); Diario.render();
    }
  }

  /* certificado imprimível (A4) */
  function certificado() {
    const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ests = EST(), nome = esc(Estado.nome || 'Detetive da Biodiversidade');
    const pistas = ests.reduce((n, e) => n + e.pistas.filter(p => Estado.achou(p.id)).length, 0), tot = Estado.total();
    const selos = GUIA_CAMPO.selos.filter(sl => Diario.seloGanho(sl));
    const c = $('certificado');
    c.innerHTML = `<div class="cert-folha">
      <p class="cert-pre">Centro de Educação Ambiental Fazenda Uruçu · Trilha Ecológica Bioma Caatinga</p>
      <h1>Certificado de Detetive da Biodiversidade</h1>
      <p class="cert-txt">Certificamos que</p>
      <p class="cert-nome">${nome}</p>
      <p class="cert-txt">percorreu os ${ests.length} trechos da trilha, registrou ${pistas} de ${tot} pistas, diagnosticou a saúde ambiental de cada trecho e resolveu a investigação <i>“${MISTERIO.titulo}”</i>.</p>
      <ul class="cert-stats"><li><b>${pistas}/${tot}</b> pistas</li><li><b>${ests.filter(e => Estado.diagnosticado(e.id)).length}/${ests.length}</b> trechos diagnosticados</li>
        ${Estado.dados.primeira.length ? `<li><b>${Estado.dados.primeira.length}</b> identificações de primeira</li>` : ''}${Estado.dados.avistados.length ? `<li><b>${Estado.dados.avistados.length}</b> espécies avistadas em campo</li>` : ''}</ul>
      ${selos.length ? `<div class="cert-selos">${selos.map(sl => `<span class="cert-selo ${sl.id}"><span>${sl.nome}</span></span>`).join('')}</div>` : '<div class="cert-selos"></div>'}
      <div class="cert-rodape"><div class="cert-ass"><span>${nome}</span><small>Detetive</small></div>
        <div class="cert-data"><span>${new Date().toLocaleDateString('pt-BR')}</span><small>Craíbas, Alagoas</small></div></div>
      <div class="cert-logos"><img src="assets/logos/cea.png" alt="CEA — Centro de Educação Ambiental"><img src="assets/logos/mvv.png" alt="Mineração Vale Verde"></div>
      <p class="cert-epi">“E o sertão é um paraíso...” — Euclides da Cunha, <i>Os Sertões</i></p>
    </div>
    <div class="cert-acoes"><button id="certImprimir">Imprimir / salvar em PDF</button><button id="certFechar">Fechar</button>
      <p>Se a janela de impressão não abrir (alguns celulares e visualizadores bloqueiam), faça uma captura de tela do certificado.</p></div>`;
    c.hidden = false; c.scrollTop = 0;
    // a folha A4 inteira cabe na tela (no celular, rola)
    const f = c.querySelector('.cert-folha'); f.style.zoom = '';
    if (innerWidth > 640) f.style.zoom = Math.min(1, (innerHeight - 110) / f.offsetHeight).toFixed(3);
    $('certImprimir').focus({ preventScroll: true });
  }
  function fecharCertificado() { const c = $('certificado'); if (c.hidden) return false; c.hidden = true; return true; }

  /* carta de abertura do mistério */
  function abrirCarta() {
    const c = $('carta'), L = MISTERIO.carta;
    c.innerHTML = `<div class="carta-palco">
      <p class="carta-achado">Dentro do diário havia uma carta dobrada…</p>
      <div class="carta-escala" id="cartaEscala">
        <article class="carta-folha">
          <span class="dobra d1"></span><span class="dobra d2"></span>
          <p class="carta-local">Fazenda Uruçu, Craíbas — Alagoas</p>
          <h2 id="cartaTit" class="carta-saud">${L[0]}</h2>
          ${L.slice(1).map(l => `<p class="carta-l">${l}</p>`).join('')}
          <p class="carta-desp">Com esperança,</p>
          <p class="carta-ass">${MISTERIO.assinatura.replace(/^—\s*/, '')}</p>
          <div class="lacre" aria-hidden="true">${Esbocos.svg('abelha', true)}</div>
        </article>
      </div>
      <button id="btnComecar">Aceitar a investigação</button>
      <p class="carta-aviso">${MISTERIO.aviso}</p>
    </div>`;
    c.hidden = false; document.body.classList.add('carta-aberta'); ajustarCarta();
    c.querySelector('#btnComecar').focus({ preventScroll: true });
  }
  /* a carta tem tamanho fixo e é escalada para caber inteira na tela, sem rolagem */
  function ajustarCarta() {
    const e = $('cartaEscala'); if (!e || $('carta').hidden) return;
    const k = Math.min((innerWidth - 24) / 540, (innerHeight - 190) / 630, 1.15);
    e.style.setProperty('--k', Math.max(.4, k).toFixed(3));
  }
  function fecharCarta() { const c = $('carta'); if (c.hidden) return false; c.hidden = true; document.body.classList.remove('carta-aberta'); Estado.lerCarta(); Som.desbloquear(); return true; }

  async function irPara(i) {
    if (i < 0 || i >= EST().length || i === estacao && Cena.atual === i) return;
    estacao = i; Estado.estacao = i; anguloAtual = null;
    await Cena.mostrar(i); hud();
  }

  /* mapa aéreo ampliado com a rota e viagem rápida */
  function abrirMapa() {
    const ests = EST(), m = $('mapaGrande');
    const rota = ests.map((e, i) => (i ? 'L' : 'M') + e.mapa.x + ' ' + e.mapa.y).join(' ');
    m.innerHTML = `<div class="mg-cartao">
      <div class="mg-foto"><img src="${TRILHA_CONFIG.drone.imagem}" alt="Vista aérea da sede e da caatinga da Fazenda Uruçu">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${rota}" fill="none" stroke="#f5ead2" stroke-width=".6" stroke-dasharray="1.6 1" vector-effect="non-scaling-stroke" style="stroke-width:3px"/></svg>
        ${ests.map((e, i) => `<button class="mg-pino${i === estacao ? ' atual' : ''}${Estado.diagnosticado(e.id) ? ' ok' : ''}" data-i="${i}" style="left:${e.mapa.x}%;top:${e.mapa.y}%" aria-label="Ir para estação ${e.numero}: ${e.nome}">${e.numero}<span>${e.nome}</span></button>`).join('')}
      </div>
      <div class="mg-texto"><div><h3>Reserva Legal · Fazenda Uruçu, Craíbas/AL</h3>
        <p>Foto aérea da sede do Centro de Educação Ambiental, no Agreste alagoano. Em volta, a caatinga arbustivo-arbórea cobre o terreno suavemente ondulado, cortada por estradas de terra; manchas mais verdes acompanham a umidade. Toque num número para viajar até a estação. Posições dos pontos aproximadas.</p></div>
        <button class="mg-fechar">Fechar mapa</button></div></div>`;
    m.hidden = false; m.querySelector('.mg-fechar').focus();
  }
  function fecharMapa() { const m = $('mapaGrande'); if (m.hidden) return false; m.hidden = true; return true; }

  function abrirDiario(alvo, paraDiag) { Som.desbloquear(); Diario.abrir(typeof alvo === 'number' ? alvo : ultimaEstacaoColetada != null ? ultimaEstacaoColetada : estacao, paraDiag === true); ultimaEstacaoColetada = null; Cena.pausado = true; hud(); }
  function fecharDiario() { Diario.fechar(); Cena.pausado = false; hud(); }

  function init() {
    // texturas opcionais configuradas
    const tx = TRILHA_CONFIG.texturas, raiz = document.documentElement.style;
    // caminho absoluto: url() relativo dentro de variável CSS seria resolvido a partir de css/
    const abs = (u) => `url('${new URL(u, location.href).href}')`;
    if (tx.couro) raiz.setProperty('--tex-couro', abs(tx.couro));
    if (tx.papel) raiz.setProperty('--tex-papel', abs(tx.papel));
    if (tx.mesa) raiz.setProperty('--tex-mesa', abs(tx.mesa));

    estacao = Math.min(Estado.estacao || 0, EST().length - 1);
    Cena.init(coletar).then(() => Cena.gerarMiniaturas()).then(() => { Diario.render(); hud(); });
    Diario.init();
    Cena.mostrar(estacao).then(() => { hud(); $('carregando').classList.add('fora'); });

    $('legenda').addEventListener('click', (e) => {
      if (e.target.closest('#btnBinoculo')) {
        if (Date.now() - binocT < 5000) { toast('O binóculo está embaçado… espere alguns segundos.'); return; }
        binocT = Date.now(); Estado.usarAjuda();
        const r = Cena.binoculo();
        if (r === 'outro-angulo') toast('Nada por aqui. Experimente outro ângulo do trecho: veja a contagem de pistas em cada botão.');
        else if (r) toast('Algo chamou sua atenção naquela direção. Procure com calma.');
        return;
      }
      if (e.target.closest('.leg-toggle')) { const id = EST()[estacao].id; legRecolhida[id] = !legRecolhida[id]; hud(); return; }
      if (e.target.closest('#btnDiagnosticar')) { abrirDiario(estacao, true); return; }
      const a = e.target.closest('.btn-angulo');
      if (a) { anguloAtual = a.dataset.src || null; Cena.mostrarAngulo(anguloAtual).then(hud); }
    });
    $('certificado').addEventListener('click', (e) => {
      if (e.target.closest('#certImprimir')) { try { window.print(); } catch (_) { toast('Não foi possível abrir a impressão aqui. Faça uma captura de tela.'); } }
      else if (e.target.closest('#certFechar') || e.target.id === 'certificado') fecharCertificado();
    });
    $('carta').addEventListener('click', (e) => { if (e.target.closest('#btnComecar')) fecharCarta(); });
    if (!Estado.dados.cartaLida) abrirCarta();
    addEventListener('resize', ajustarCarta);
    $('mapaGrande').addEventListener('click', (e) => {
      const b = e.target.closest('.mg-pino');
      if (b) { fecharMapa(); irPara(+b.dataset.i); return; }
      if (e.target.closest('.mg-fechar') || e.target.id === 'mapaGrande') fecharMapa();
    });
    $('btnAnt').addEventListener('click', () => irPara(estacao - 1));
    $('btnProx').addEventListener('click', () => irPara(estacao + 1));
    $('pontos').addEventListener('click', (e) => { const b = e.target.closest('.ponto'); if (b) irPara(+b.dataset.i); });
    $('btnDiario').addEventListener('click', abrirDiario);
    $('fecharDiario').addEventListener('click', fecharDiario);
    $('btnSom').addEventListener('click', () => { const on = Som.alternar(); $('btnSom').classList.toggle('mudo', !on); $('btnSom').setAttribute('aria-pressed', String(!on)); });
    $('btnAjustes').addEventListener('click', (e) => { e.stopPropagation(); $('painelAjustes').hidden = !$('painelAjustes').hidden; });
    document.addEventListener('click', (e) => { if (!e.target.closest('#painelAjustes,#btnAjustes')) $('painelAjustes').hidden = true; });
    $('optApresentacao').addEventListener('click', () => {
      Estado.preencherTudo(); Diario.render(); Cena.atualizar(); hud(); $('painelAjustes').hidden = true;
      toast('Modo apresentação: todas as pistas e diagnósticos preenchidos.');
    });
    $('optReiniciar').addEventListener('click', () => {
      const b = $('optReiniciar');
      if (!b.dataset.conf) { b.dataset.conf = '1'; b.textContent = 'Toque de novo para apagar o progresso'; setTimeout(() => { delete b.dataset.conf; b.textContent = 'Reiniciar diário'; }, 3000); return; }
      Estado.reiniciar(); Diario.render(); Cena.atualizar(); hud(); delete b.dataset.conf; b.textContent = 'Reiniciar diário'; $('painelAjustes').hidden = true;
      toast('Diário em branco. Boa investigação!');
    });
    $('optCalibrar').addEventListener('click', () => {
      const on = Cena.alternarCalibrar(); $('optCalibrar').textContent = on ? 'Sair da calibração' : 'Calibrar coordenadas';
      if (on) toast('Calibração: clique na foto para ver e copiar o x% / y%. Os hotspots mostram seus valores atuais.', 5000);
    });

    addEventListener('keydown', (e) => {
      if (e.target.isContentEditable) return;
      Som.desbloquear();
      if (!$('certificado').hidden) { if (e.key === 'Escape') fecharCertificado(); return; }
      if (Diario.aberto) {
        if (e.key === 'ArrowRight') Diario.virar(1);
        else if (e.key === 'ArrowLeft') Diario.virar(-1);
        else if (e.key === 'Escape') { if (!Diario.fecharDetalhe()) fecharDiario(); }
      } else if (e.key === 'Escape') {
        fecharCarta() || Cena.fecharLupa() || fecharMapa();
      } else if (!$('carta').hidden) {
        return;
      } else if (!$('lupa').hidden || !$('mapaGrande').hidden) {
        return;
      } else {
        if (e.key === 'ArrowRight') irPara(estacao + 1);
        else if (e.key === 'ArrowLeft') irPara(estacao - 1);
      }
      if (e.key.toLowerCase() === 'j' && !e.ctrlKey && !e.metaKey) Diario.aberto ? fecharDiario() : abrirDiario();
    });
    addEventListener('pointerdown', () => Som.desbloquear(), { once: true });
  }

  return { init, irPara, ligar, abrirMapa, certificado, aviso: (t) => toast(t, 4500) };
})();

Jogo.init();
