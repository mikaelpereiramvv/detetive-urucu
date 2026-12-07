/* =====================================================================
   Diario — caderno de campo físico com virada de página em 3D.
   As páginas são geradas a partir do TRILHA_CONFIG (lista linear):
     [0] guarda com mapa · [1] folha de rosto
     por estação: abertura + 2 pistas por página … + Observações & Diagnóstico
     Guia de Campo (glossário + quadro) · Laudo (2 páginas) · Anotações
   Folha 0 = capa (frente) + página 0 (verso). Folha k = página 2k-1 (frente,
   direita) + página 2k (verso, esquerda). spread s = folhas já viradas.
   ===================================================================== */
const Diario = (() => {
  const $ = (id) => document.getElementById(id);
  const PW = 540, PH = 720;
  const REDUZ = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EST = () => TRILHA_CONFIG.estacoes;
  let folhas = [], spread = 0, animando = false, escala = 1, aberto = false, pendente = null, ladoPendente = 'esq';
  let ultimaConferencia = null;
  let umaPagina = false, lado = 'esq';   // celular em pé: mostra uma página por vez
  let marcos = {};                       // índice da página que abre cada seção (abas)
  const L = () => folhas.length;
  const spreadDaPagina = (i) => Math.floor(i / 2) + 1;
  const paginaDaEstacao = (i) => marcos['est' + i] || 1;
  const spreadDaEstacao = (i) => spreadDaPagina(paginaDaEstacao(i));
  const ladoDaPagina = (i) => (i % 2 === 0 ? 'esq' : 'dir');
  const POR_PAGINA = 2;

  /* ================== CONTEÚDO DAS PÁGINAS ================== */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nomeArquivo = (est) => (est.foto.split('/').pop() || '').replace(/\.[a-z]+$/i, '');
  const legendaFoto = (est, p) => p.semFoto ? 'só no desenho' : 'Estação ' + est.numero;
  const folio = (n) => `<span class="folio">${n}</span>`;
  /* marginália do Seu Mikael: folhas prensadas e manchas coladas no papel */
  const amostras = {
    'ipe-amassado': 'ipe-amassado.webp',
    'algodao-amassado': 'algodao-amassado.webp',
    'folha-quebradica': 'folha-quebradica.webp',
    'barro-esfregado': 'barro-esfregado.webp',
    'semente-alada': 'semente-alada.webp',
  };
  const deco = (nome, cls) => `<img class="deco ${cls}" src="assets/marginalia/${amostras[nome] || nome + '.png'}" alt="" aria-hidden="true" draggable="false">`;
  const vestigiosEstacao = {
    portico: ['vestigio-barro-vermelho', 'direita'],
    caatinga: ['vestigio-ramo-catingueira', 'esquerda'],
    agua: ['vestigio-petalas-craibeira', 'direita'],
    viveiro: ['vestigio-vagem-angico', 'centro'],
    cactario: ['vestigio-flor-cacto', 'direita'],
    palmatoria: ['vestigio-folha-rendada', 'esquerda'],
    meliponario: ['vestigio-cera-urucu', 'direita'],
  };

  const vestigiosEntrePistas = {
    caatinga: ['herbario-aroeira', 'direita'],
    agua: ['herbario-craibeira', 'esquerda'],
    viveiro: ['herbario-iperoxo', 'direita'],
    palmatoria: ['pena-barrada', 'centro'],
    meliponario: ['herbario-angico', 'esquerda'],
  };

  const vestigio = (nome, lado) => `<div class="espaco-vestigio ${lado}" aria-hidden="true">
    <img src="assets/marginalia/${nome}.webp" alt="" draggable="false">
  </div>`;

  function polaroid(est, ei, p, rot, lado) {
    if (p.semFoto) {
      return `<div class="polaroid ficha" style="--r:${rot}deg"><div class="foto ficha-txt">
        <span>Não deu tempo de fotografar</span><small>avistado e registrado em esboço</small></div><span class="fita"></span>
        <span class="leg">${esc(legendaFoto(est, p))}</span></div>`;
    }
    return `<div class="polaroid" style="--r:${rot}deg"><div class="foto" style="${Cena.recorte(ei, p, lado)}"></div>
      <span class="fita"></span><span class="leg">${esc(legendaFoto(est, p))}</span></div>`;
  }

  function cartao(est, ei, p, n) {
    const rot = ((n * 37) % 9) - 4;
    if (!Estado.achou(p.id)) {
      return `<article class="cartao vazio" data-e="${ei}" data-p="${p.id}">
        <div class="cartao-topo"><div class="moldura-vazia" style="--r:${rot}deg"><div class="silhueta" aria-hidden="true">${Esbocos.svg(p.esboco)}</div><span>?</span></div>
        <div class="cabeca"><h3>Pista não registrada</h3><p class="dica">Procure ${esc(p.dica)}.</p><span class="cat">${p.categoria}</span></div></div></article>`;
    }
    return `<article class="cartao${Estado.eNova(p.id) ? ' nova' : ''}" data-e="${ei}" data-p="${p.id}" tabindex="0" role="button" aria-label="Ver detalhes: ${esc(p.nome)}">
      <div class="cartao-topo">${polaroid(est, ei, p, rot, 112)}
        <div class="esboco">${Esbocos.svg(p.esboco)}</div>
        <div class="cabeca"><h3>${esc(p.nome)}</h3><p class="cient">${esc(p.cientifico)}</p><span class="cat">${p.categoria}</span></div></div>
      <p class="nota">${esc(p.nota)}</p>
      ${p.curiosidade ? `<p class="curio"><b>Papel ecológico:</b> ${esc(p.curiosidade)}</p>` : ''}
    </article>`;
  }

  const MEDALHAS = ['ouro', 'prata', 'bronze'];
  const medalha = (est) => MEDALHAS[Math.min(2, Estado.tentativasLig(est.id))];
  function carimbo(est) {
    const m = medalha(est);
    return `<div class="carimbo" data-est="${est.id}"><span>Trecho preservado</span><b>DIAGNOSTICADO</b>
      <small>Estação ${est.numero} · ${Estado.dados.diag[est.id] || ''}</small><em class="medalha ${m}">${m === 'ouro' ? 'de primeira' : m === 'prata' ? '2ª tentativa' : 'com persistência'}</em></div>`;
  }

  const VEREDITO = { descartado: 'Descartado', confirmado: 'Confirmado', pista: 'Pista' };
  const nomeSuspeito = (id) => (MISTERIO.suspeitos.find(x => x.id === id) || {}).nome || id;
  function blocoSuspeitas(est) {
    return `<section class="fio"><h4>Quadro de suspeitos</h4>${(est.suspeitas || []).map(x =>
      `<p class="susp-linha ${x.veredito}"><span class="susp-carimbo">${VEREDITO[x.veredito]}</span><b>${esc(nomeSuspeito(x.suspeito))}</b> ${esc(x.texto)}</p>`).join('')}</section>`;
  }

  /* diagnóstico: ligar 3 papéis às pistas certas (conferidos juntos, estilo Obra Dinn) */
  function blocoDiagnostico(est) {
    const achadas = est.pistas.filter(p => Estado.achou(p.id));
    const lig = est.diagnostico.ligacoes;
    const nomeDe = (id) => (est.pistas.find(p => p.id === id) || {}).nome || id;
    if (Estado.diagnosticado(est.id)) {
      return `<section class="diag feito"><h4>Diagnóstico do trecho</h4>
        <ul class="lig-feitas">${lig.map(l => `<li><span>${esc(l.papel)}</span><b>${esc(nomeDe(l.pista))}</b></li>`).join('')}</ul>
        <p class="expl">${esc(est.diagnostico.explicacao)}</p>${carimbo(est)}</section>${blocoSuspeitas(est)}`;
    }
    if (achadas.length < est.pistas.length) {
      return `<section class="diag bloqueado"><h4>Diagnóstico do trecho</h4>
        <p>Colete todas as pistas para diagnosticar <b>(${achadas.length}/${est.pistas.length})</b>.</p>
        <div class="selo-vazio">aguardando<br>carimbo</div></section>`;
    }
    const sel = Estado.ligSel(est.id), ult = Estado.ultimaLig(est.id), tent = Estado.tentativasLig(est.id);
    // a mesma pista não pode cumprir dois papéis
    const opcoes = (i) => `<option value="">— escolha a pista —</option>` + achadas.map(p => {
      const usada = sel.some((v, j) => j !== i && v === p.id);
      return `<option value="${p.id}"${sel[i] === p.id ? ' selected' : ''}${usada ? ' disabled' : ''}>${esc(p.nome)}${usada ? ' (já usada)' : ''}</option>`;
    }).join('');
    return `<section class="diag ligar"><h4>Diagnóstico do trecho</h4>
      <p class="perg">Pense no que aconteceria sem cada pista. Ligue cada frase à pista certa: as três são conferidas juntas.</p>
      ${lig.map((l, i) => `<label class="lig-linha"><span>${esc(l.papel)}</span>
        <select class="lig" data-est="${est.id}" data-i="${i}" aria-label="${esc(l.papel)}">${opcoes(i)}</select></label>`).join('')}
      <button class="btn-ligar" data-est="${est.id}" ${lig.every((_, i) => sel[i]) ? '' : 'disabled'}>Confirmar diagnóstico</button>
      ${tent ? `<p class="pista-erro">${ult} de 3 ligações certas. ${tent >= 2 ? 'Releia as notas das pistas com calma: o carimbo agora será de bronze.' : 'Releia as pistas coladas nestas páginas. O carimbo agora será de prata.'}</p>` : ''}</section>`;
  }

  /* croqui à mão: setas e anotações de margem */
  function observacoes(est) {
    const o = est.observacoes || {};
    const data = Estado.dados.diag[est.id] || '— / — / —';
    return `<section class="obs">${deco('rabisco-tempo', 'd-tempo')}<h4>Observações de campo do trecho</h4>
      <div class="obs-grade">
        <svg viewBox="0 0 200 150" class="croqui" aria-hidden="true"><g filter="url(#lapis)">
          <path d="M20 140 q40 -50 80 -60 q50 -12 90 -70" class="caminho"/>
          <path d="M60 40 q20 -10 40 4 l-6 -10 M100 44 l-10 2" class="seta"/>
          <path d="M150 120 q-20 -6 -26 -28 l-4 10 M124 92 l8 6" class="seta"/>
          ${[[30, 60], [44, 72], [160, 40], [176, 56], [120, 130]].map(([x, y]) => `<path d="M${x} ${y} l-6 12 h12z M${x} ${y + 12} v5" class="arv"/>`).join('')}
          <circle cx="100" cy="80" r="7" class="ponto"/><text x="112" y="84">aqui</text>
        </g></svg>
        <dl>
          <dt>Clima</dt><dd>${esc(o.clima)}</dd>
          <dt>Solo</dt><dd>${esc(o.solo)}</dd>
          <dt>Croqui</dt><dd>${esc(o.croqui)}</dd>
        </dl>
      </div>
      <div class="data-campo"><span>Data</span><b>${esc(data)}</b></div></section>`;
  }

  function entradaDiario(est) {
    if (!Estado.visitou(est.id)) return `<p class="entrada vazia">Ainda não estive neste trecho.</p>`;
    return `<p class="entrada"><span class="dt">${esc(est.observacoes && est.observacoes.clima ? est.observacoes.clima.split(',')[0] : '')}.</span> ${esc(est.entrada || '')}</p>`;
  }

  const faixaEstacao = (ei, est) => { const u = Estado.visitou(est.id) && Cena.faixa(ei);
    return u ? `<figure class="faixa-est"><div class="foto" style="background-image:url('${u}')"></div><span class="fita f1"></span><span class="fita f2"></span></figure>` : ''; };
  const notaMargem = (est) => est.margem && Estado.visitou(est.id) ? `<p class="margem-damiao">${esc(est.margem)}<span>— M.</span></p>` : '';
  function cabecalhoEstacao(est) {
    return `<header class="cab-est"><span class="num">Estação ${est.numero} de ${EST().length}</span><h2>${esc(est.nome)}</h2></header>`;
  }

  function mapaTrilha() {
    const xs = EST().map(e => e.mapa.x), ys = EST().map(e => e.mapa.y);
    // escala única nos dois eixos: preserva a geometria da vista aérea
    const dx = Math.max(1, Math.max(...xs) - Math.min(...xs)), dy = Math.max(1, Math.max(...ys) - Math.min(...ys));
    const k = Math.min(340 / dx, 340 / dy), ox = 240 - dx * k / 2, oy = 270 - dy * k / 2;
    const nx = (v) => ox + (v - Math.min(...xs)) * k, ny = (v) => oy + (v - Math.min(...ys)) * k;
    const pts = EST().map(e => [nx(e.mapa.x), ny(e.mapa.y)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(' ');
    return `<svg viewBox="0 0 480 520" class="mapa-trilha" aria-hidden="true"><g filter="url(#lapis)">
      <path d="M20 500 q120 -40 200 -10 q140 40 250 -30" class="contorno"/><path d="M10 120 q160 30 230 -10 q120 -60 230 -20" class="contorno"/>
      <path d="M40 300 q90 -50 180 -20 q110 40 220 -40" class="contorno"/>
      <path d="${d}" class="caminho"/>
      ${pts.map((p, i) => `<g class="mapa-pino" data-ir="${i}" role="button" tabindex="0" aria-label="Ir para a estação ${i + 1}" transform="translate(${p[0]} ${p[1]})"><circle r="19" class="${Estado.diagnosticado(EST()[i].id) ? 'ok' : ''}"/>
        <text y="6" text-anchor="middle">${i + 1}</text>${Estado.diagnosticado(EST()[i].id) ? '<path d="M20 -16 l6 8 l12 -18" class="check"/>' : ''}</g>`).join('')}
      <g transform="translate(420 70)"><path d="M0 -26 v52 M-10 -14 l10 -12 l10 12"/><text y="44" text-anchor="middle">N</text></g>
      ${[[90, 210], [130, 230], [340, 380], [380, 360], [250, 160]].map(([x, y]) => `<path d="M${x} ${y} l-6 12 h12z M${x} ${y + 12} v6" class="arv"/>`).join('')}
    </g></svg>`;
  }

  const pagMapa = () => `<div class="pagina guarda"><h2 class="tit-mapa">Mapa da Trilha Ecológica</h2>
      <p class="sub-mapa">Bioma Caatinga · esboço a partir da vista aérea</p>${mapaTrilha()}
      <ol class="leg-mapa">${EST().map((e, i) => `<li><button class="ir-estacao" data-ir="${i}">${esc(e.nome)}</button></li>`).join('')}</ol></div>`;

  const pagRosto = () => `<div class="pagina rosto">${deco('mancha-cafe', 'd-cafe')}${deco('barro-esfregado', 'd-barro-esfregado')}
      <p class="pre">Diário de Campo</p><h1>${esc(TRILHA_CONFIG.titulo)}</h1>
      <p class="loc">${esc(TRILHA_CONFIG.local)}</p>
      <div class="linha-nome"><span>Pertence a:</span><span class="nome" id="nomeDetetive" contenteditable="true" spellcheck="false" data-ph="escreva seu nome">${esc(Estado.nome)}</span></div>
      <div class="instr"><h3>Como investigar</h3>
        <p>1. Percorra os ${EST().length} trechos e examine a paisagem com a lupa: compare o que a lente mostra com as descrições.</p>
        <p>2. Com todas as pistas do trecho, ligue cada frase à pista certa e ganhe o carimbo.</p>
        <p>3. Cada carimbo confirma ou descarta um suspeito no quadro.</p>
        <p>4. Aponte a causa, prove com as pistas e assine o laudo.</p></div>
      <div class="inst"><span>Realização</span>
        <img src="assets/logos/cea.png" alt="CEA — Centro de Educação Ambiental"><img src="assets/logos/mvv.png" alt="Mineração Vale Verde"></div>${folio(1)}</div>`;

  const pagEpigrafe = () => `<div class="pagina epigrafe">${deco('folha-quebradica', 'd-folha-quebradica')}${deco('ipe-amassado', 'd-ipe-amassado')}
      <blockquote><p>“E o sertão é um paraíso...”</p>
      <footer>Euclides da Cunha, <cite>Os Sertões</cite> (1902)</footer></blockquote>
      <p class="epi-nota">Escrito diante da caatinga reverdecida depois da chuva. Quem a vê na seca, cinzenta e sem folhas, dificilmente acredita. Este diário existe para provar que ele tinha razão.</p></div>`;

  const pagCarta = (n) => `<div class="pagina carta-pag">${deco('semente-alada', 'd-semente-alada')}<div class="envelope">
      <p class="pre">Carta encontrada dentro do diário</p><h2>${esc(MISTERIO.titulo)}</h2>
      ${MISTERIO.carta.map(l => `<p class="l">${esc(l)}</p>`).join('')}
      <p class="ass">${esc(MISTERIO.assinatura)}</p></div>
      <p class="aviso-ficcao">${esc(MISTERIO.aviso)}</p>${folio(n)}</div>`;

  /* estado de cada suspeito a partir dos trechos diagnosticados */
  function situacaoSuspeitos() {
    const sit = {};
    MISTERIO.suspeitos.forEach(x => { sit[x.id] = { v: null, ev: [] }; });
    EST().forEach(e => { if (!Estado.diagnosticado(e.id)) return; (e.suspeitas || []).forEach(x => {
      const o = sit[x.suspeito]; if (!o) return;
      o.ev.push({ n: e.numero, t: x.texto, v: x.veredito });
      if (x.veredito !== 'pista' || !o.v) o.v = o.v === 'confirmado' ? o.v : x.veredito;
    }); });
    return sit;
  }
  function pagLinhas(n) {
    const sit = situacaoSuspeitos();
    return `<div class="pagina linhas"><header class="cab-est"><span class="num">Investigação</span><h2>Quadro de suspeitos</h2></header>
      <p class="linhas-intro">As suspeitas do Seu Mikael. Cada trecho diagnosticado confirma ou descarta uma delas.</p>
      <ol class="suspeitos">${MISTERIO.suspeitos.map(x => { const o = sit[x.id];
        return `<li class="${o.v || 'aberto'}"><div class="susp-cab"><b>${esc(x.nome)}</b>${o.v ? `<span class="susp-carimbo">${VEREDITO[o.v]}</span>` : '<span class="susp-aberto">?</span>'}</div>
          ${o.ev.length ? o.ev.map(ev => `<span class="susp-ev">Est. ${ev.n}: ${esc(ev.t)}</span>`).join('') : '<span class="susp-ev vazio">Sem provas ainda.</span>'}</li>`; }).join('')}</ol>${folio(n)}</div>`;
  }

  const pagLivre = (n) => `<div class="pagina livre">${deco('prensada-umbuzeiro', 'd-livre')}${deco('rabisco-setas', 'd-livre-r')}${folio(n)}</div>`;

  function pagGlossario(n) {
    return `<div class="pagina guia com-vestigio"><div class="texto-vestigio"><header class="cab-est"><span class="num">Guia de campo da Caatinga</span><h2>Glossário do investigador</h2></header>
      <dl class="glossario">${GUIA_CAMPO.glossario.map(g => `<div class="verbete"><div class="g-esb">${Esbocos.svg(g.esboco)}</div>
        <div><dt>${esc(g.termo)}</dt><dd>${esc(g.def)}</dd></div></div>`).join('')}</dl></div>${vestigio('vestigio-raizes-secas', 'esquerda')}${folio(n)}</div>`;
  }
  function pagQuadro(n) {
    return `<div class="pagina guia com-vestigio"><div class="texto-vestigio"><header class="cab-est"><span class="num">Guia de campo da Caatinga</span><h2>Quem faz o quê na rede da vida</h2></header>
      <table class="quadro"><thead><tr><th>Ser vivo</th><th>Papel</th><th>Como</th></tr></thead><tbody>
      ${GUIA_CAMPO.quadro.map(q => `<tr><td><b>${esc(q.ser)}</b><i>${esc(q.cient)}</i></td><td>${esc(q.papel)}</td><td>${esc(q.como)}</td></tr>`).join('')}
      </tbody></table>
      <p class="guia-nota">Polinizadores levam pólen entre flores; dispersores espalham sementes; predadores e decompositores mantêm o equilíbrio. Tire um e a rede inteira sente.</p></div>${vestigio('vestigio-capim-seco', 'direita')}${folio(n)}</div>`;
  }

  function contagemCategorias() {
    const cats = {};
    EST().forEach(e => e.pistas.forEach(p => { cats[p.categoria] = cats[p.categoria] || [0, 0]; cats[p.categoria][1]++; if (Estado.achou(p.id)) cats[p.categoria][0]++; }));
    return cats;
  }
  function seloGanho(sl) {
    let tot = 0, prim = 0;
    EST().forEach(e => e.pistas.forEach(p => { if (sl.categorias.includes(p.categoria)) { tot++; if (Estado.dados.primeira.includes(p.id)) prim++; } }));
    return tot > 0 && prim / tot >= 0.75;
  }

  function pagLaudoEsq(n) {
    const cats = contagemCategorias();
    return `<div class="pagina"><header class="cab-est"><span class="num">Conclusão</span><h2>Laudo de saúde ambiental</h2></header>
      <table class="laudo"><thead><tr><th>Trecho</th><th>Pistas</th><th>Situação</th></tr></thead><tbody>
      ${EST().map(e => `<tr><td>${e.numero}. ${esc(e.nome)}</td><td class="n">${e.pistas.filter(p => Estado.achou(p.id)).length}/${e.pistas.length}</td>
        <td>${Estado.diagnosticado(e.id) ? '<span class="mini-carimbo">diagnosticado</span>' : '<span class="pend">pendente</span>'}</td></tr>`).join('')}
      </tbody></table>
      <h4 class="sub-laudo">Evidências por tipo</h4>
      <ul class="barras">${Object.entries(cats).map(([c, [a, t]]) => `<li><span>${c}</span><i><b style="width:${a / t * 100}%"></b></i><em>${a}/${t}</em></li>`).join('')}</ul>
      ${folio(n)}</div>`;
  }

  /* conclusão: apontar a causa, provar com pistas e recomendar (conferido tudo junto) */
  function pagConclusao(n) {
    const c = Estado.concl, ok = Estado.laudoOk, sit = situacaoSuspeitos();
    const achadas = EST().flatMap(e => e.pistas.filter(p => Estado.achou(p.id)).map(p => ({ p, e })));
    const prontas = EST().every(e => Estado.diagnosticado(e.id));
    if (ok) {
      const acao = MISTERIO.acoes.find(a => a.certa);
      return `<div class="pagina conclusao-pag"><header class="cab-est"><span class="num">Conclusão da investigação</span><h2>${esc(MISTERIO.titulo)}</h2></header>
        <p class="concl-final"><b>Causa:</b> ${esc(nomeSuspeito(MISTERIO.culpado))}.</p>
        <ul class="concl-provas">${MISTERIO.provas.map((pr, i) => { const p = achadas.find(a => a.p.id === c.provas[i]);
          return `<li>${esc(pr.afirmacao)} <i>Prova: ${esc(p ? p.p.nome : '')}</i></li>`; }).join('')}</ul>
        <p class="concl-final"><b>Recomendação:</b> ${esc(acao.txt)}</p>
        <div class="carimbo carimbo-concl"><span>Investigação</span><b>RESOLVIDA</b><small>${new Date().toLocaleDateString('pt-BR')}</small></div>${folio(n)}</div>`;
    }
    if (!prontas) {
      return `<div class="pagina conclusao-pag com-vestigio"><div class="texto-vestigio"><header class="cab-est"><span class="num">Conclusão da investigação</span><h2>${esc(MISTERIO.titulo)}</h2></header>
        <p class="instr-lac">Diagnostique todos os trechos antes de concluir. Faltam: ${EST().filter(e => !Estado.diagnosticado(e.id)).map(e => e.numero).join(', ')}.</p></div>${vestigio('vestigio-barro-vermelho', 'esquerda')}${folio(n)}</div>`;
    }
    const opsPista = (i) => `<option value="">— escolha a pista —</option>` + EST().map(e => `<optgroup label="Estação ${e.numero}">${e.pistas.filter(p => Estado.achou(p.id)).map(p =>
      `<option value="${p.id}"${c.provas[i] === p.id ? ' selected' : ''}>${esc(p.nome)}</option>`).join('')}</optgroup>`).join('');
    const completo = c.suspeito && c.acao && MISTERIO.provas.every((_, i) => c.provas[i]);
    return `<div class="pagina conclusao-pag"><header class="cab-est"><span class="num">Conclusão da investigação</span><h2>${esc(MISTERIO.titulo)}</h2></header>
      <h4 class="concl-passo">1. Qual suspeito explica a caixa fraca?</h4>
      <div class="concl-susp">${MISTERIO.suspeitos.map(x => `<button class="op-susp${c.suspeito === x.id ? ' sel' : ''}" data-susp="${x.id}" aria-pressed="${c.suspeito === x.id}">${esc(x.nome)}</button>`).join('')}</div>
      <h4 class="concl-passo">2. Prove com uma pista para cada frase</h4>
      ${MISTERIO.provas.map((pr, i) => `<label class="lig-linha"><span>${esc(pr.afirmacao)}</span><select class="prova" data-i="${i}" aria-label="${esc(pr.afirmacao)}">${opsPista(i)}</select></label>`).join('')}
      <h4 class="concl-passo">3. O que recomendar ao Seu Mikael?</h4>
      <div class="concl-acoes">${MISTERIO.acoes.map(a => `<button class="op-acao${c.acao === a.id ? ' sel' : ''}" data-acao="${a.id}" aria-pressed="${c.acao === a.id}">${esc(a.txt)}</button>`).join('')}</div>
      <div class="acoes-lac"><button class="btn-conferir" ${completo ? '' : 'disabled'}>Conferir conclusão</button>
        <button class="btn-limpar" ${c.suspeito || c.acao || c.provas.some(Boolean) ? '' : 'disabled'}>Limpar tudo</button></div>
      ${Estado.dados.laudoTent && ultimaConferencia != null ? `<p class="pista-erro">${ultimaConferencia} de 5 partes conferem. Volte ao quadro de suspeitos e às pistas.</p>` : ''}
      ${folio(n)}</div>`;
  }

  function pagLaudoDir(n) {
    const todos = Estado.laudoOk;
    const nome = Estado.nome || '__________________';
    const selos = GUIA_CAMPO.selos.map(sl => {
      const ok = seloGanho(sl);
      return `<div class="selo-esp ${sl.id}${ok ? ' ganho' : ''}" title="${esc(sl.nome)}: acerte de primeira 3 de cada 4 identificações dessa área"><span>${esc(sl.nome)}</span><small>${ok ? 'conquistado' : '¾ de primeira'}</small></div>`;
    }).join('');
    return `<div class="pagina laudo-final">${todos ? '' : deco('prensada-umbuzeiro', 'd-laudo')}
      <div class="selos-esp">${selos}</div>
      ${todos ? `<p class="conclusao">${esc(MISTERIO.resolucao)}</p>
        <p class="margem-damiao bilhete">${esc(MISTERIO.bilhete.replace(/\s*— M\.$/, ''))}<span>— M.</span></p>
        <p class="stats">Identificações de primeira: <b>${Estado.dados.primeira.length}</b> de ${EST().reduce((n, e) => n + e.pistas.length, 0)} · Carimbos de ouro: <b>${EST().filter(e => medalha(e) === 'ouro').length}</b> de ${EST().length}</p>
        <div class="selo-final"><svg viewBox="0 0 200 200"><defs><path id="circ" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0"/></defs>
          <circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="60"/>
          <text><textPath href="#circ">DETETIVE DA BIODIVERSIDADE · FAZENDA URUÇU ·</textPath></text>
          <text x="100" y="96" text-anchor="middle" class="g">Caatinga</text><text x="100" y="122" text-anchor="middle" class="p">${new Date().getFullYear()}</text></svg></div>
        <div class="assinatura"><span class="ass">${esc(nome)}</span><span class="linha">Assinatura do(a) detetive</span></div>
        <button class="btn-certificado">Imprimir / salvar certificado</button>`
      : `<p class="conclusao">O laudo só pode ser assinado depois que a conclusão da investigação, na página anterior, estiver completa e conferida.</p>
        ${EST().some(e => !Estado.diagnosticado(e.id)) ? `<p class="faltam">Estações sem diagnóstico: ${EST().filter(e => !Estado.diagnosticado(e.id)).map(e => e.numero).join(', ')}.</p>` : ''}`}
      ${folio(n)}</div>`;
  }

  const pagNotas = (n) => `<div class="pagina notas">${deco('mancha-terra', 'd-terra')}${deco('algodao-amassado', 'd-algodao-amassado')}<h3>Anotações de campo</h3>
      <div class="pautas" id="notasCampo" contenteditable="true" spellcheck="false" aria-label="Anotações de campo" data-ph="Escreva aqui o que você observou…">${esc(Estado.notas)}</div>
      <div class="refs"><h4>Referências da placa</h4>
      <p>Lei nº 12.651/2012 — Código Florestal · Lei nº 9.605/1998 — Lei de Crimes Ambientais</p>
      <h4>Personagens</h4><p>Seu Mikael e sua carta são fictícios, criados para o jogo. Fotografias da Reserva Legal da Fazenda Uruçu, Craíbas/AL.</p></div>${folio(n)}</div>`;

  function capa() {
    return `<button type="button" class="capa capa-ilustrada" aria-label="Abrir o Diário de Campo — Detetive da Biodiversidade">
      <img src="assets/diario/capa.webp" width="1080" height="1440" alt="Capa em couro com uma abelha uruçu em dourado sobre a paisagem da Caatinga. Fazenda Uruçu, CEA e Mineração Vale Verde." draggable="false">
    </button>`;
  }

  /* bolso da contracapa: inventário de amostras coletadas */
  function contracapa() {
    const amostras = [];
    EST().forEach((e, ei) => e.pistas.forEach(p => { if (p.amostra && Estado.achou(p.id)) amostras.push({ ei, p }); }));
    return `<div class="contracapa"><div class="costura"></div><span class="cantoneira sup"></span><span class="cantoneira inf"></span>
      <div class="bolso-area">
        <div class="fichas">${amostras.map(({ ei, p }, i) => `<button class="ficha-amostra" style="--i:${i};left:calc((100% - 84px) * ${amostras.length > 1 ? (i / (amostras.length - 1)).toFixed(3) : 0});--r:${(i % 2 ? 1 : -1) * (3 + (i % 4) * 2)}deg" data-e="${ei}" data-p="${p.id}">
          <span>${esc(p.amostra)}</span></button>`).join('')}</div>
        <div class="nota-bolso"><span>Nota rápida</span><div id="notaBolso" contenteditable="true" spellcheck="false" aria-label="Nota rápida (as mesmas anotações de campo)" data-ph="Anote aqui…">${esc(Estado.notas)}</div></div>
        <div class="bolso"><span>Amostras &amp; sementes</span><small>${amostras.length ? amostras.length + ' no bolso · toque para abrir' : 'vazio · registre pistas de solo, sementes e abelhas'}</small></div>
      </div></div>`;
  }

  /* monta a lista linear de páginas e as marcas das abas */
  function paginas() {
    const P = [pagEpigrafe(), pagRosto(), pagMapa(), pagCarta(3), pagLinhas(4)];
    marcos = { mapa: 2, misterio: 3 };
    EST().forEach((est, ei) => {
      marcos['est' + ei] = P.length;
      // 1ª página: cabeçalho + entrada de diário + 1 pista; depois 2 pistas por página
      P.push(`<div class="pagina abertura">${cabecalhoEstacao(est)}${faixaEstacao(ei, est)}${entradaDiario(est)}${notaMargem(est)}<div class="cartoes">${cartao(est, ei, est.pistas[0], 0)}</div>${folio(P.length)}</div>`);
      // a última página com um só cartão recebe as observações de campo (em vez de meia página vazia)
      const sobra = (est.pistas.length - 1) % POR_PAGINA === 1;
      for (let i = 1; i < est.pistas.length; i += POR_PAGINA) {
        const ultima = i + POR_PAGINA >= est.pistas.length;
        const amostra = ultima && vestigiosEntrePistas[est.id];
        P.push(`<div class="pagina${amostra ? ' com-vestigio' : ''}">
          <div class="texto-vestigio"><div class="cartoes">${est.pistas.slice(i, i + POR_PAGINA).map((p, n) => cartao(est, ei, p, i + n)).join('')}</div>
          ${ultima && sobra ? observacoes(est) : ''}</div>
          ${amostra ? vestigio(...amostra) : ''}${folio(P.length)}</div>`);
      }
      // espécies sem foto: até 4 por página
      for (let i = 0; est.extras && i < est.extras.length; i += 4) {
        const croqui = est.id === 'meliponario' && i === 0 ? deco('rabisco-croqui-caixas', 'd-croqui') : '';
        P.push(`<div class="pagina extras">${croqui}<h4 class="extras-tit">Também vistos por aqui${i ? ' (continuação)' : ''}</h4>
          ${i ? '' : '<p class="extras-sub">Anotações do Seu Mikael: “Por aqui eu costumava ver estes também. Não consegui fotografá-los, então ficaram só no desenho. Fique de olhos abertos.”</p>'}
          ${est.extras.slice(i, i + 4).map(x => `<article class="extra${Estado.avistou(x.id) ? ' visto' : ''}"><div class="esboco">${Esbocos.svg(x.esboco)}
            ${Estado.avistou(x.id) ? '<span class="carimbo-visto">✓ avistado</span>' : ''}</div>
            <div><button class="btn-avistado" data-x="${x.id}" aria-pressed="${Estado.avistou(x.id)}">${Estado.avistou(x.id) ? '✓ Avistado em campo' : 'Avistado em campo?'}</button><h3>${esc(x.nome)}</h3><p class="cient">${esc(x.cientifico)}</p><p class="nota">${esc(x.nota)}</p></div></article>`).join('')}${folio(P.length)}</div>`);
      }
      marcos['diag' + ei] = P.length;
      P.push(`<div class="pagina pag-diag com-vestigio">
        <div class="texto-vestigio">${sobra ? '' : observacoes(est)}${blocoDiagnostico(est)}</div>
        ${vestigio(...vestigiosEstacao[est.id])}${folio(P.length)}</div>`);
    });
    if (P.length % 2) P.push(pagLivre(P.length));
    marcos.guia = P.length;
    P.push(pagGlossario(P.length), pagQuadro(P.length + 1));
    marcos.laudo = P.length;
    P.push(pagLaudoEsq(P.length), pagConclusao(P.length + 1), pagLaudoDir(P.length + 2), pagNotas(P.length + 3));
    return P;
  }

  /* folhas: [frente, verso] */
  function PAGINAS() {
    const P = paginas(), F = [[capa(), P[0]]];
    for (let k = 1; 2 * k - 1 < P.length; k++) F.push([P[2 * k - 1], P[2 * k] || pagLivre(2 * k)]);
    return F;
  }

  /* ================== MOTOR DE VIRADA ================== */
  function construir() {
    const livro = $('livro');
    PAGINAS().forEach((_, k) => {
      const el = document.createElement('div');
      el.className = 'folha' + (k === 0 ? ' folha-capa' : '');
      el.innerHTML = `<div class="face frente pag-dir"><div class="conteudo"></div><div class="sombra-face"></div></div>
        <div class="face verso pag-esq"><div class="conteudo"></div><div class="sombra-face"></div></div>`;
      livro.insertBefore(el, $('sombraDir'));
      folhas.push({ el, cf: el.querySelector('.frente .conteudo'), cv: el.querySelector('.verso .conteudo'),
        sf: el.querySelector('.frente .sombra-face'), sv: el.querySelector('.verso .sombra-face') });
    });
    $('abas').innerHTML = [['Mapa', marcos.mapa], ['✉', marcos.misterio], ...EST().map((e, i) => [String(e.numero), paginaDaEstacao(i)]), ['Guia', marcos.guia], ['Laudo', marcos.laudo]]
      .map(([t, pg]) => `<button class="aba ${/^\d$/.test(t) ? 'aba-est' : 'aba-nav'}" data-s="${spreadDaPagina(pg)}" data-p="${pg}" ${/^\d$/.test(t) ? `data-est="${EST()[+t - 1].id}"` : ''} ${t === '✉' ? 'aria-label="Carta e suspeitos"' : ''}>${t}</button>`).join('');
  }

  function render() {
    const P = PAGINAS();
    folhas.forEach((f, k) => { f.cf.innerHTML = P[k][0]; f.cv.innerHTML = P[k][1]; });
    $('baseDir').innerHTML = contracapa();
    document.querySelectorAll('.aba-est').forEach(b => b.classList.toggle('feita', Estado.diagnosticado(b.dataset.est)));
    const nome = $('nomeDetetive');
    if (nome) nome.addEventListener('input', () => { Estado.nome = nome.textContent.trim(); });
    // as anotações de campo e a nota rápida da contracapa são o mesmo texto
    [$('notasCampo'), $('notaBolso')].forEach((el, i, todos) => {
      if (!el) return;
      let t = null;
      const salvar = () => { Estado.notas = el.innerText; const outro = todos[1 - i]; if (outro && document.activeElement !== outro) outro.innerText = Estado.notas; };
      el.addEventListener('input', () => { clearTimeout(t); t = setTimeout(salvar, 400); });
      el.addEventListener('blur', salvar);
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
    });
  }

  /* Economia de memória (celulares): só ficam no DOM as faces que aparecem.
     Em repouso: verso da folha à esquerda + frente da folha à direita.
     Durante a virada: a folha que gira e as páginas que ela revela. */
  function ordenar(animK) {
    folhas.forEach((f, k) => {
      f.el.style.zIndex = k === animK ? 100 : (k < spread ? k + 1 : 2 * L() - k);
      const anim = k === animK;
      const verso = anim || k === spread - 1 || (animK != null && k === animK - 1);
      const frente = anim || k === spread || (animK != null && k === animK + 1);
      f.el.classList.toggle('anim', anim);
      f.el.classList.toggle('mostra-verso', verso);
      f.el.classList.toggle('mostra-frente', frente);
    });
    $('livro').classList.toggle('fechado', spread === 0);
    $('livro').classList.toggle('no-fim', spread === L());
    document.querySelectorAll('.aba').forEach(a => {
      const s = +a.dataset.s, prox = +(a.nextElementSibling ? a.nextElementSibling.dataset.s : 99);
      a.classList.toggle('ativa', spread >= s && spread < prox);
    });
  }

  /* ---------- papel flexível: durante a virada, a folha é dividida em faixas
     verticais (cópias recortadas das faces) que giram um pouco menos que a parte
     presa à lombada. O resultado é uma curva, como papel de verdade. ---------- */
  const CORTES = [.3, .47, .61, .73, .83, .92], PESOS = [.1, .13, .16, .18, .2, .23];
  function montarCurva(k) {
    const f = folhas[k];
    if (k === 0 || f.curva || REDUZ) return;      // a capa de couro continua rígida; movimento reduzido = virada simples
    const fr0 = f.el.querySelector('.frente'), vs0 = f.el.querySelector('.verso');
    const segs = []; let pai = f.el, abs = 0;
    CORTES.forEach((c, i) => {
      const sL = c * PW, eL = (CORTES[i + 1] || 1) * PW;
      const seg = document.createElement('div');
      seg.className = 'curva-seg';
      seg.style.left = (sL - abs) + 'px'; seg.style.width = (PW - sL) + 'px';
      const fr = fr0.cloneNode(true), vs = vs0.cloneNode(true);
      [fr, vs].forEach(n => {
        n.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
        n.classList.add('curva-face'); n.setAttribute('aria-hidden', 'true');
        n.style.left = (-sL) + 'px'; n.style.width = PW + 'px';
      });
      fr.style.clipPath = `inset(0 ${Math.max(0, PW - eL - 1)}px 0 ${sL}px)`;
      vs.style.clipPath = `inset(0 ${sL}px 0 ${Math.max(0, PW - eL - 1)}px)`;
      seg.append(fr, vs); pai.appendChild(seg);
      segs.push({ seg, sf: fr.querySelector('.sombra-face'), sv: vs.querySelector('.sombra-face') });
      pai = seg; abs = sL;
    });
    const c1 = CORTES[0] * PW;
    fr0.style.clipPath = `inset(0 ${PW - c1 - 1}px 0 0)`;
    vs0.style.clipPath = `inset(0 0 0 ${PW - c1 - 1}px)`;
    f.curva = segs;
  }
  function curvar(k, t, sinal) {
    const f = folhas[k]; if (!f.curva) return;
    // a ponta "atrasa" em relação à lombada: curva máxima no meio da virada
    const total = Math.sin(t * Math.PI) * 64 * sinal;
    let acum = 0;
    const base = -t * 180;
    f.curva.forEach((g, i) => {
      const b = total * PESOS[i]; acum += b;
      g.seg.style.transform = `rotateY(${b.toFixed(2)}deg)`;
      // luz pela inclinação real de cada faixa: quanto mais de lado, mais escura
      const abs = (base + acum) * Math.PI / 180;
      const sombra = (1 - Math.abs(Math.cos(abs))) * .45;
      g.sf.style.opacity = Math.min(.7, sombra + (base + acum < -90 ? .3 : 0)).toFixed(3);
      g.sv.style.opacity = Math.min(.7, sombra + (base + acum > -90 ? .3 : 0)).toFixed(3);
    });
  }
  function desmontarCurva(k) {
    const f = folhas[k]; if (!f || !f.curva) return;
    f.curva[0].seg.remove();
    f.el.querySelector('.frente').style.clipPath = ''; f.el.querySelector('.verso').style.clipPath = '';
    f.curva = null;
  }

  function angulo(k, a, sinal) {
    const f = folhas[k]; f.el.style.transform = `rotateY(${a}deg)`;
    const t = -a / 180, proj = Math.cos(t * Math.PI), sDir = $('sombraDir'), sEsq = $('sombraEsq');
    f.sf.style.opacity = (Math.min(1, t * 1.8) * .6).toFixed(3);
    f.sv.style.opacity = (Math.min(1, (1 - t) * 1.8) * .6).toFixed(3);
    if (sinal) curvar(k, t, sinal);
    const forca = Math.sin(t * Math.PI);
    if (t < .5) { sDir.style.opacity = forca.toFixed(3); sDir.style.transform = `translateX(${PW * proj}px)`; sEsq.style.opacity = 0; }
    else { sEsq.style.opacity = forca.toFixed(3); sEsq.style.transform = `translateX(${PW * proj}px)`; sDir.style.opacity = 0; }
  }

  const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  function animarFolha(k, de, para, dur) {
    return new Promise(ok => {
      animando = true; ordenar(k);
      // abrir/fechar a capa desloca o livro ao centro junto com a virada
      if (k === 0) $('livro').classList.toggle('fechado', para === 0);
      const sinal = para < de ? 1 : -1;
      montarCurva(k);
      const t0 = performance.now();
      const passo = (agora) => {
        const x = Math.min(1, (agora - t0) / dur);
        angulo(k, de + (para - de) * ease(x), sinal);
        if (x < 1) requestAnimationFrame(passo);
        else { desmontarCurva(k); $('sombraDir').style.opacity = 0; $('sombraEsq').style.opacity = 0; animando = false; ok(); }
      };
      requestAnimationFrame(passo);
    });
  }

  async function virar(dir, rapido) {
    if (animando) return;
    if (dir > 0 && spread >= L()) return;
    if (dir < 0 && spread <= 0) return;
    const k = dir > 0 ? spread : spread - 1;
    Som.folha(rapido);
    await animarFolha(k, dir > 0 ? 0 : -180, dir > 0 ? -180 : 0, rapido ? 340 : 860);
    spread += dir; ordenar(); posicionar(); aposVirar();
  }

  let viagem = 0;   // um novo pedido de navegação cancela o anterior
  async function irPara(s, ladoAlvo) {
    s = Math.max(0, Math.min(L(), s));
    pendente = null;   // um pedido explícito substitui o destino guardado na abertura
    const minha = ++viagem;
    while (spread !== s && minha === viagem) {
      if (animando || drag) { await new Promise(r => setTimeout(r, 60)); continue; }
      await virar(s > spread ? 1 : -1, Math.abs(s - spread) > 1);
    }
    if (minha === viagem) { lado = ladoAlvo || 'esq'; posicionar(); }
  }

  function definir(s) {
    spread = s;
    folhas.forEach((f, k) => { f.el.style.transform = `rotateY(${k < s ? -180 : 0}deg)`; f.sf.style.opacity = 0; f.sv.style.opacity = 0; });
    ordenar(); posicionar(); aposVirar();
  }

  /* registra no papel as novidades visíveis (lápis + carimbo) */
  function aposVirar() {
    if (!aberto) return;
    // primeira abertura: depois da capa, segue direto para o trecho da última pista
    if (pendente != null && spread === 1) { const alvo = pendente, ld = ladoPendente; pendente = null; setTimeout(() => irPara(alvo, ld), 250); return; }
    const vis = [];
    if (spread > 0) vis.push(folhas[spread - 1].cv);
    if (spread < L()) vis.push(folhas[spread].cf);
    const novas = vis.flatMap(v => [...v.querySelectorAll('.cartao.nova')]);
    if (novas.length) {
      novas.forEach((c, i) => { c.style.animationDelay = (i * .5) + 's'; c.classList.add('escrevendo'); c.classList.remove('nova'); });
      Som.lapis(.9 + novas.length * .4);
      Estado.limparNovas(novas.map(c => c.dataset.p));
    }
    const pend = Estado.dados.carimboNovo;
    const c = pend && vis.map(v => v.querySelector(`.carimbo[data-est="${pend}"]`)).find(Boolean);
    if (c) { Estado.consumirCarimbo(); c.classList.add('batendo'); setTimeout(() => Som.carimbo(), 260); }
  }

  /* ================== ARRASTAR OS CANTOS (dog-ears) ================== */
  let drag = null;
  function inicioDrag(e, lado) {
    if (animando) return;
    const k = lado === 'dir' ? spread : spread - 1;
    if (k < 0 || k >= L()) return;
    e.preventDefault();
    drag = { k, lado, x0: e.clientX, moveu: false, a: lado === 'dir' ? 0 : -180 };
    ordenar(k);
    e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId);
  }
  function moveDrag(e) {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x0) > 6 && !drag.moveu) { drag.moveu = true; Som.folha(); montarCurva(drag.k); }
    if (!drag.moveu) return;
    const r = $('livro').getBoundingClientRect(), espinha = r.left + r.width / 2, pw = PW * escala;
    const p = Math.max(0, Math.min(1, (espinha + pw - e.clientX) / (2 * pw)));
    drag.a = -180 * p; angulo(drag.k, drag.a, drag.lado === 'dir' ? 1 : -1);
  }
  async function fimDrag() {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moveu) { virar(d.lado === 'dir' ? 1 : -1); return; }
    const t = -d.a / 180, completa = d.lado === 'dir' ? t > .35 : t < .65;
    const para = d.lado === 'dir' ? (completa ? -180 : 0) : (completa ? 0 : -180);
    await animarFolha(d.k, d.a, para, 380);
    if (completa) { spread += d.lado === 'dir' ? 1 : -1; lado = d.lado === 'dir' ? 'esq' : 'dir'; }
    ordenar(); posicionar(); aposVirar();
  }

  /* ================== ESCALA ================== */
  function ajustarEscala() {
    const a = $('livroArea').getBoundingClientRect();
    umaPagina = a.width < 700 && a.height > a.width;
    escala = umaPagina ? Math.min((a.width - 8) / (PW + 20), a.height / (PH + 60))
                       : Math.min(a.width / (PW * 2 + 40), a.height / (PH + 60), 1.25);
    posicionar();
  }
  /* no modo de uma página, desliza o livro para centralizar o lado lido */
  function posicionar() {
    let off = 0;
    if (umaPagina && spread > 0) off = (spread === L() || lado === 'esq') ? PW / 2 : -PW / 2;
    $('livroEscala').style.transform = `translate(-50%,-50%) scale(${escala}) translateX(${off}px)`;
    $('livroEscala').classList.toggle('uma-pagina', umaPagina);
    // celular: as abas acompanham a página visível
    const abas = $('abas');
    if (umaPagina) { abas.style.left = (off >= 0 ? 0 : PW) + 'px'; abas.style.right = (off >= 0 ? PW : 0) + 'px'; }
    else { abas.style.left = ''; abas.style.right = ''; }
    $('setaDir').disabled = spread === L();
    $('setaEsq').disabled = spread === 0;
  }

  /* avançar/voltar: no celular percorre página a página */
  async function passo(dir) {
    if (animando) return;
    if (!umaPagina) return virar(dir);
    if (dir > 0) {
      if (spread > 0 && lado === 'esq' && spread < L()) { lado = 'dir'; posicionar(); Som.folha(true); return; }
      lado = 'esq'; await virar(1);
    } else {
      if (spread > 0 && lado === 'dir') { lado = 'esq'; posicionar(); Som.folha(true); return; }
      lado = 'dir'; await virar(-1);
    }
    posicionar();
  }

  /* ================== DETALHE (lightbox) ================== */
  function detalhe(ei, pid) {
    const est = EST()[ei], p = est.pistas.find(q => q.id === pid);
    if (!p || !Estado.achou(pid)) return;
    const box = $('detalhe');
    const lado = innerWidth <= 640 ? 220 : 300;
    box.innerHTML = `<div class="det-papel" role="dialog" aria-modal="true" aria-label="${esc(p.nome)}">
      <button class="det-fechar" aria-label="Fechar">✕</button>
      ${p.semFoto ? `<div class="polaroid grande ficha" style="--r:-2deg"><div class="foto ficha-txt"><span>Não deu tempo de fotografar</span><small>avistado e registrado em esboço</small></div><span class="fita"></span><span class="leg">só no desenho</span></div>`
        : `<div class="polaroid grande" style="--r:-2deg"><div class="foto" style="${Cena.recorte(ei, p, lado)}"></div><span class="fita"></span>
        <span class="leg">${esc(legendaFoto(est, p))}</span></div>`}
      <div class="det-texto"><span class="cat">${p.categoria} · Estação ${est.numero}</span><h3>${esc(p.nome)}</h3><p class="cient">${esc(p.cientifico)}</p>
        <div class="esboco grande">${Esbocos.svg(p.esboco)}</div><p class="nota-g">${esc(p.nota)}</p>
        ${p.curiosidade ? `<p class="curio-g"><b>Papel ecológico:</b> ${esc(p.curiosidade)}</p>` : ''}
        ${p.amostra ? `<div class="etiqueta-amostra"><span>Amostra coletada</span><b>${esc(p.amostra)}</b><small>Guardada no bolso da contracapa · Estação ${est.numero}</small></div>` : ''}</div></div>`;
    box.hidden = false;
    box.querySelector('.det-fechar').focus();
  }

  /* ================== API ================== */
  return {
    get aberto() { return aberto; },
    get animando() { return animando; },
    spreadDaEstacao,
    init() {
      construir(); render(); definir(0);
      new ResizeObserver(ajustarEscala).observe($('livroArea'));
      $('setaEsq').addEventListener('click', () => passo(-1));
      $('setaDir').addEventListener('click', () => passo(1));
      $('abas').addEventListener('click', (e) => { const b = e.target.closest('.aba'); if (b) irPara(+b.dataset.s, ladoDaPagina(+b.dataset.p)); });
      $('orelhaDir').addEventListener('pointerdown', (e) => inicioDrag(e, 'dir'));
      $('orelhaEsq').addEventListener('pointerdown', (e) => inicioDrag(e, 'esq'));
      addEventListener('pointermove', moveDrag);
      addEventListener('pointerup', fimDrag);
      addEventListener('pointercancel', fimDrag);
      $('livro').addEventListener('click', (e) => {
        if (spread === 0 && e.target.closest('.folha-capa')) { passo(1); return; }
        const ir = e.target.closest('[data-ir]');
        if (ir) { const i = +ir.dataset.ir; irPara(spreadDaEstacao(i), ladoDaPagina(paginaDaEstacao(i))); return; }
        const av = e.target.closest('.btn-avistado');
        if (av) { if (Estado.alternarAvistado(av.dataset.x)) Som.lapis(.3); render(); return; }
        if (e.target.closest('.btn-limpar')) { Estado.limparConclusao(); ultimaConferencia = null; Som.risco(); render(); return; }
        if (e.target.closest('.btn-certificado')) { Jogo.certificado(); return; }
        const bl = e.target.closest('.btn-ligar');
        if (bl) { Jogo.ligar(bl.dataset.est); return; }
        const os = e.target.closest('.op-susp');
        if (os) { Estado.definirConcl('suspeito', os.dataset.susp); Som.lapis(.3); render(); return; }
        const oa = e.target.closest('.op-acao');
        if (oa) { Estado.definirConcl('acao', oa.dataset.acao); Som.lapis(.3); render(); return; }
        if (e.target.closest('.btn-conferir')) {
          const c = Estado.concl;
          const certas = (c.suspeito === MISTERIO.culpado ? 1 : 0) + ((MISTERIO.acoes.find(a => a.id === c.acao) || {}).certa ? 1 : 0)
            + MISTERIO.provas.filter((pr, i) => pr.aceita.includes(c.provas[i])).length;
          ultimaConferencia = certas;
          const ok = certas === 5;
          Estado.conferirLaudo(ok);
          if (ok) { Som.carimbo(); Jogo.aviso('Investigação resolvida! Vire a página e assine o laudo.'); } else Som.risco();
          render(); return;
        }
        const c = e.target.closest('.cartao:not(.vazio)');
        if (c) detalhe(+c.dataset.e, c.dataset.p);
      });
      $('livro').addEventListener('change', (e) => {
        const sl = e.target.closest('select.lig');
        if (sl) { Estado.escolher(sl.dataset.est, +sl.dataset.i, sl.value || null); render(); return; }
        const pv = e.target.closest('select.prova');
        if (pv) { Estado.definirConcl('provas', pv.value || null, +pv.dataset.i); render(); }
      });
      $('livro').addEventListener('keydown', (e) => {
        const g = e.target.closest('.mapa-pino'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
        const c = e.target.closest('.cartao'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); detalhe(+c.dataset.e, c.dataset.p); }
      });
      $('baseDir').addEventListener('click', (e) => { const f = e.target.closest('.ficha-amostra'); if (f) detalhe(+f.dataset.e, f.dataset.p); });
      $('detalhe').addEventListener('click', (e) => { if (e.target.id === 'detalhe' || e.target.closest('.det-fechar')) $('detalhe').hidden = true; });
    },
    render() { render(); if (aberto) aposVirar(); },
    abrir(alvoEstacao, paraDiag) {
      aberto = true; render();
      const pg = alvoEstacao != null ? (paraDiag ? marcos['diag' + alvoEstacao] : paginaDaEstacao(alvoEstacao)) : null;
      $('mesa').hidden = false; document.body.classList.add('diario-aberto');
      requestAnimationFrame(() => { ajustarEscala(); $('mesa').classList.add('visivel'); });
      if (pg != null && spread > 0) irPara(spreadDaPagina(pg), ladoDaPagina(pg));
      else { if (pg != null) { pendente = spreadDaPagina(pg); ladoPendente = ladoDaPagina(pg); } aposVirar(); if (paraDiag && spread === 0) setTimeout(() => passo(1), 450); }
    },
    fechar() {
      aberto = false; $('detalhe').hidden = true;
      $('mesa').classList.remove('visivel'); document.body.classList.remove('diario-aberto');
      setTimeout(() => { if (!aberto) $('mesa').hidden = true; }, 350);
    },
    virar: passo, irPara, detalhe, contagemCategorias, seloGanho, fecharDetalhe() { const d = $('detalhe'); if (!d.hidden) { d.hidden = true; return true; } return false; }
  };
})();
