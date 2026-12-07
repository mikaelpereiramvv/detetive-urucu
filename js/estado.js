/* =====================================================================
   Estado — progresso do jogador (salvo no navegador, se disponível)
   ===================================================================== */
const Estado = (() => {
  const CHAVE = 'detetive-urucu-v2', ANTIGA = 'detetive-urucu-v1';
  const BASE = () => ({ achadas: [], novas: [], diag: {}, erros: {}, nome: '', estacao: 0, carimboNovo: null, notas: '', ajuda: 0,
    visitadas: [], avistados: [], cartaLida: false, primeira: [], idErros: 0, ligSel: {}, ligTent: {}, ligUlt: {}, lacunas: {}, laudoOk: false, laudoTent: 0, concl: { suspeito: null, provas: [], acao: null } });
  let d = BASE();
  try {
    // migração: aproveita o progresso salvo pela versão anterior
    const s = JSON.parse(localStorage.getItem(CHAVE)) || JSON.parse(localStorage.getItem(ANTIGA));
    if (s) d = Object.assign(d, s);
  } catch (_) {}
  // migração de IDs de pistas renomeadas (colidiam com IDs de estações)
  const RENOMEADAS = { agua: 'curso-agua', meliponario: 'caixas-meliponario' };
  ['achadas', 'novas', 'primeira'].forEach(k => { if (Array.isArray(d[k])) d[k] = [...new Set(d[k].map(id => RENOMEADAS[id] || id))]; });
  if (!Array.isArray(d.avistados)) d.avistados = [];
  if (!d.concl || !Array.isArray(d.concl.provas)) d.concl = { suspeito: null, provas: [], acao: null };
  // v1/v2 antiga: diagnóstico era múltipla escolha; mantém os carimbos já ganhos

  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (_) {} };

  return {
    get dados() { return d; },
    achou: (id) => d.achadas.includes(id),
    registrar(id) { if (!d.achadas.includes(id)) { d.achadas.push(id); d.novas.push(id); salvar(); } },
    eNova: (id) => d.novas.includes(id),
    limparNovas(ids) { d.novas = d.novas.filter(x => !ids.includes(x)); salvar(); },
    diagnosticado: (estId) => !!d.diag[estId],
    diagnosticar(estId) { d.diag[estId] = new Date().toLocaleDateString('pt-BR'); d.carimboNovo = estId; salvar(); },
    erros: (estId) => d.erros[estId] || [],
    errar(estId, i) { d.erros[estId] = (d.erros[estId] || []).concat(i); salvar(); },
    consumirCarimbo() { const c = d.carimboNovo; d.carimboNovo = null; salvar(); return c; },
    set nome(v) { d.nome = v; salvar(); },
    /* ---- mistério e investigação ---- */
    avistou: (id) => d.avistados.includes(id),
    alternarAvistado(id) { d.avistados = d.avistados.includes(id) ? d.avistados.filter(x => x !== id) : d.avistados.concat(id); salvar(); return d.avistados.includes(id); },
    limparConclusao() { d.concl = { suspeito: null, provas: [], acao: null }; salvar(); },
    get concl() { return d.concl; },
    definirConcl(campo, valor, i) { if (campo === 'provas') { d.concl.provas = d.concl.provas.slice(); d.concl.provas[i] = valor; } else d.concl[campo] = valor; salvar(); },
    visitar(id) { if (!d.visitadas.includes(id)) { d.visitadas.push(id); salvar(); } },
    visitou: (id) => d.visitadas.includes(id),
    lerCarta() { d.cartaLida = true; salvar(); },
    identificou(id, deprimeira) { if (deprimeira && !d.primeira.includes(id)) d.primeira.push(id); salvar(); },
    errouId() { d.idErros++; salvar(); },
    ligSel(estId) { return d.ligSel[estId] || []; },
    escolher(estId, i, pista) { d.ligSel[estId] = (d.ligSel[estId] || []).slice(); d.ligSel[estId][i] = pista; salvar(); },
    tentativaLig(estId, certas) { d.ligTent[estId] = (d.ligTent[estId] || 0) + 1; d.ligUlt[estId] = certas; salvar(); },
    ultimaLig: (estId) => d.ligUlt[estId],
    tentativasLig: (estId) => d.ligTent[estId] || 0,
    get lacunas() { return d.lacunas; },
    preencher(slot, palavra) { if (palavra == null) delete d.lacunas[slot]; else d.lacunas[slot] = palavra; salvar(); },
    get laudoOk() { return d.laudoOk; },
    conferirLaudo(ok) { d.laudoTent++; if (ok) d.laudoOk = true; salvar(); },
    set notas(v) { d.notas = v; salvar(); },
    get notas() { return d.notas || ''; },
    usarAjuda() { d.ajuda = (d.ajuda || 0) + 1; salvar(); },
    get nome() { return d.nome; },
    set estacao(v) { d.estacao = v; salvar(); },
    get estacao() { return d.estacao; },
    completa(est) { return est.pistas.every(p => d.achadas.includes(p.id)); },
    total() { return TRILHA_CONFIG.estacoes.reduce((n, e) => n + e.pistas.length, 0); },
    preencherTudo() {
      TRILHA_CONFIG.estacoes.forEach(e => {
        e.pistas.forEach(p => { if (!d.achadas.includes(p.id)) d.achadas.push(p.id); });
        if (!d.diag[e.id]) d.diag[e.id] = new Date().toLocaleDateString('pt-BR');
        if (!d.visitadas.includes(e.id)) d.visitadas.push(e.id);
        d.ligSel[e.id] = e.diagnostico.ligacoes.map(l => l.pista);
      });
      d.concl = { suspeito: MISTERIO.culpado, provas: MISTERIO.provas.map(p => p.aceita[0]), acao: MISTERIO.acoes.find(a => a.certa).id };
      d.laudoOk = true; d.cartaLida = true;
      d.novas = []; d.achadas = d.achadas.filter(id => TRILHA_CONFIG.estacoes.some(e => e.pistas.some(p => p.id === id))); salvar();
    },
    reiniciar() { const n = d.nome, no = d.notas, av = d.avistados; d = BASE(); d.nome = n; d.notas = no; d.avistados = av; salvar(); }
  };
})();
