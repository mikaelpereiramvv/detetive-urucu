/* =====================================================================
   Esbocos — desenhos em grafite/nanquim (SVG) para o diário.
   Cada esboço usa o filtro #lapis (index.html) para tremer o traço.
   Para trocar por ilustrações feitas no Gemini, preencha
   ESBOCOS_IMAGEM (chave = tipo de esboço, valor = caminho da imagem).
   ===================================================================== */
const ESBOCOS_IMAGEM = {
  // gerados no Gemini (mandacaru, semente e os ícones da placa seguem em SVG)
  xiquexique: 'assets/esbocos/xiquexique.png',
  juazeiro: 'assets/esbocos/juazeiro.png',
  umbuzeiro: 'assets/esbocos/umbuzeiro.png',
  tatu: 'assets/esbocos/tatu.png',
  prea: 'assets/esbocos/prea.png',
  nascente: 'assets/esbocos/nascente.png',
  craibeira: 'assets/esbocos/craibeira.png',
  ninho: 'assets/esbocos/ninho.png',
  abelha: 'assets/esbocos/abelha.png',
  serapilheira: 'assets/esbocos/serapilheira.png',
  sombrite: 'assets/esbocos/sombrite.png',
  muda: 'assets/esbocos/muda.png',
  tubete: 'assets/esbocos/tubete.png',
  placa: 'assets/esbocos/placa.png',
  placarest: 'assets/esbocos/placarest.png',
  // lote 2 do Gemini
  mandacaru: 'assets/esbocos/mandacaru.png', semente: 'assets/esbocos/semente.png',
  facheiro: 'assets/esbocos/facheiro.png', frutocacto: 'assets/esbocos/frutocacto.png', cactojovem: 'assets/esbocos/cactojovem.png',
  jurema: 'assets/esbocos/jurema.png', cercacactario: 'assets/esbocos/cercacactario.png', solovermelho: 'assets/esbocos/solovermelho.png',
  palmatoria: 'assets/esbocos/palmatoria.png', florpalmatoria: 'assets/esbocos/florpalmatoria.png', troncocacto: 'assets/esbocos/troncocacto.png',
  espinhos: 'assets/esbocos/espinhos.png', rastroave: 'assets/esbocos/rastroave.png',
  urucuguarda: 'assets/esbocos/urucuguarda.png', urucupolen: 'assets/esbocos/urucupolen.png',
  caixaracional: 'assets/esbocos/caixaracional.png', entradacaixa: 'assets/esbocos/entradacaixa.png',
  // lote 3: espécies que vivem na Caatinga mas não aparecem nas fotos
  seriema: 'assets/esbocos/seriema.png', cachorromato: 'assets/esbocos/cachorromato.png', calango: 'assets/esbocos/calango.png',
  teiu: 'assets/esbocos/teiu.png', camaleao: 'assets/esbocos/camaleao.png', sagui: 'assets/esbocos/sagui.png',
  morcegobf: 'assets/esbocos/morcegobf.png', asabranca: 'assets/esbocos/asabranca.png', jandaira: 'assets/esbocos/jandaira.png',
  mandacaia: 'assets/esbocos/mandacaia.png', catingueira: 'assets/esbocos/catingueira.png', imburana: 'assets/esbocos/imburana.png',
  iperoxo: 'assets/esbocos/iperoxo.png', macambira: 'assets/esbocos/macambira.png', coroafrade: 'assets/esbocos/coroafrade.png',
  pauferro: 'assets/esbocos/pauferro.png', barriguda: 'assets/esbocos/barriguda.png', quipa: 'assets/esbocos/quipa.png',
  corrupiao: 'assets/esbocos/corrupiao.png', galocampina: 'assets/esbocos/galocampina.png', aroeira: 'assets/esbocos/aroeira.png',
  // segunda leva do Gemini
  carcara: 'assets/esbocos/carcara.png', galhos: 'assets/esbocos/galhos.png', aspersor: 'assets/esbocos/aspersor.png', cerca: 'assets/esbocos/cerca.png', favela: 'assets/esbocos/favela.png', mulungu: 'assets/esbocos/mulungu.png', pereiro: 'assets/esbocos/pereiro.png', barauna: 'assets/esbocos/barauna.png', tamandua: 'assets/esbocos/tamandua.png', gatodomato: 'assets/esbocos/gatodomato.png', casacadecouro: 'assets/esbocos/casacadecouro.png', anupreto: 'assets/esbocos/anupreto.png', corujaburaqueira: 'assets/esbocos/corujaburaqueira.png', jurubeba: 'assets/esbocos/jurubeba.png', maracuja: 'assets/esbocos/maracuja.png', beijaflor: 'assets/esbocos/beijaflor.png', moco: 'assets/esbocos/moco.png', tatubola: 'assets/esbocos/tatubola.png'
};

const Esbocos = (() => {
  // hachura auxiliar: linhas paralelas dentro de uma caixa
  const hach = (x, y, w, h, n, ang) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const xx = x + (w / n) * i;
      s += `<line x1="${xx}" y1="${y + h}" x2="${xx + (ang || 6)}" y2="${y}" />`;
    }
    return `<g class="hach">${s}</g>`;
  };
  const proib = (dentro) => `<circle cx="60" cy="58" r="40" class="nanquim"/>${dentro}<line x1="32" y1="30" x2="88" y2="86" class="nanquim"/>`;

  const D = {
    placa: `<line x1="22" y1="70" x2="22" y2="112"/><line x1="98" y1="70" x2="98" y2="112"/>
      <rect x="12" y="18" width="96" height="54" rx="2" class="nanquim"/>
      <rect x="12" y="18" width="96" height="12"/>${hach(14, 19, 92, 10, 22, 3)}
      <line x1="20" y1="38" x2="88" y2="38"/><line x1="20" y1="44" x2="80" y2="44"/><line x1="20" y1="50" x2="92" y2="50"/>
      <circle cx="28" cy="62" r="5"/><circle cx="46" cy="62" r="5"/><circle cx="64" cy="62" r="5"/><circle cx="82" cy="62" r="5"/>
      <path d="M8 113 q30 -4 104 0"/>`,
    fogo: proib(`<path d="M60 84 c-14 0 -20 -10 -16 -22 c3 -8 8 -10 8 -20 c8 6 10 12 9 18 c4 -3 5 -7 5 -11 c8 8 12 18 7 26 c-3 6 -7 9 -13 9z" class="nanquim"/><path d="M58 80 c-5 -2 -6 -8 -2 -13 c1 4 4 5 5 5"/>`),
    caca: proib(`<path d="M34 58 q14 -16 34 -6 q6 3 10 6 q-4 3 -10 6 q-20 10 -34 -6z" class="nanquim"/><path d="M78 58 l12 -10 v20z"/><circle cx="44" cy="55" r="1.6"/><path d="M52 50 q4 8 0 16"/>`),
    machado: proib(`<rect x="52" y="64" width="16" height="20"/><path d="M50 64 q10 -6 20 0"/><path d="M60 64 v-10"/><path d="M52 48 c-14 -18 12 -30 18 -14 c10 -6 18 10 4 14z" stroke-dasharray="3 2"/><path d="M76 72 l12 -6 l-2 12z" class="nanquim"/><line x1="86" y1="70" x2="96" y2="86"/>`),
    acesso: proib(`<circle cx="60" cy="32" r="6"/><path d="M60 38 l-4 20 l-10 18 M56 58 l12 18 M58 44 l-12 8 M58 44 l12 6" class="nanquim"/>`),
    mandacaru: `<path d="M52 114 V26 q0 -10 8 -10 q8 0 8 10 V114" class="nanquim"/>
      <path d="M52 76 h-14 q-8 0 -8 -8 V40 q0 -7 6 -7 q6 0 6 7 V64 h10"/>
      <path d="M68 66 h12 q8 0 8 -8 V34 q0 -7 6 -7 q6 0 6 7 V60 q0 14 -14 14 h-18"/>
      <line x1="56" y1="22" x2="56" y2="112"/><line x1="60" y1="18" x2="60" y2="112"/><line x1="64" y1="22" x2="64" y2="112"/>
      <path d="M50 30 l-3 -1 M50 44 l-3 -1 M50 58 l-3 -1 M70 34 l3 -1 M70 50 l3 -1 M70 90 l3 -1"/>
      <path d="M60 16 c-5 -6 -2 -12 0 -12 c2 0 5 6 0 12" class="nanquim"/><path d="M8 114 h104"/>`,
    xiquexique: `<path d="M14 112 q20 -22 46 -18 q30 4 48 18" class="nanquim"/>${hach(26, 98, 70, 12, 14, 4)}
      <path d="M50 96 q-24 -6 -30 -26 q-4 -14 6 -16 q8 0 6 14 q2 10 14 16"/>
      <path d="M62 94 q0 -30 10 -46 q6 -8 12 -2 q4 6 -4 14 q-8 12 -8 34" class="nanquim"/>
      <path d="M70 96 q20 -8 28 -24 q4 -8 -2 -10 q-6 -2 -8 8 q-6 12 -16 18"/>
      <path d="M26 64 l-3 -2 M24 74 l-3 -1 M76 52 l2 -3 M80 62 l3 -1 M94 70 l3 0"/>`,
    juazeiro: `<path d="M10 100 q40 -30 100 -60" class="nanquim"/>
      ${[[24, 88, -30], [38, 78, 30], [52, 70, -32], [66, 62, 28], [80, 54, -30], [94, 46, 26]].map(([x, y, r]) =>
        `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 c6 -12 22 -12 26 0 c-4 12 -20 12 -26 0z"/><path d="M0 0 h24 M4 0 q8 -6 18 -4 M4 0 q8 6 18 4"/></g>`).join('')}
      <circle cx="44" cy="96" r="5" class="nanquim"/><circle cx="54" cy="100" r="4"/>`,
    umbuzeiro: `<path d="M14 54 q20 -30 46 -30 q30 0 48 30 q-48 8 -94 0z" class="nanquim"/>${hach(22, 36, 76, 16, 18, 5)}
      <path d="M56 56 v18 M64 56 v18"/><line x1="4" y1="74" x2="116" y2="74" stroke-dasharray="4 3"/>
      <path d="M58 74 q-10 10 -24 14 M62 74 q10 12 26 14 M60 74 v18"/>
      <ellipse cx="30" cy="92" rx="10" ry="7" class="nanquim"/><ellipse cx="90" cy="92" rx="11" ry="7" class="nanquim"/><ellipse cx="60" cy="100" rx="8" ry="6"/>
      <text x="74" y="114" class="rot">xilopódios</text>`,
    tatu: `<path d="M8 40 q40 -18 104 0" /><ellipse cx="60" cy="40" rx="20" ry="9" class="nanquim"/>${hach(44, 34, 32, 10, 8, 3)}
      ${[[22, 72], [44, 86], [66, 72], [88, 86]].map(([x, y]) =>
        `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="5" ry="7" class="nanquim"/><path d="M-4 -7 l-2 -8 M-1 -8 l-1 -9 M2 -8 l1 -9 M4 -6 l3 -7"/></g>`).join('')}
      <path d="M6 108 h40"/><text x="50" y="111" class="rot">5 cm</text>`,
    prea: `<path d="M24 86 q-4 -28 26 -34 q22 -4 38 8 q12 2 16 12 q2 8 -8 10 q-8 12 -30 12 q-28 2 -42 -8z" class="nanquim"/>
      <circle cx="94" cy="68" r="2"/><path d="M84 56 q2 -8 8 -4 q2 4 -4 8"/><path d="M104 74 l8 2 M104 76 l8 4"/>
      <path d="M40 92 l-2 10 M70 94 l2 10"/>${hach(30, 62, 50, 22, 12, 6)}<path d="M6 106 h108"/>`,
    nascente: `<path d="M10 70 q50 -18 100 0 q-50 18 -100 0z" class="nanquim"/>
      <ellipse cx="60" cy="70" rx="18" ry="5"/><ellipse cx="60" cy="70" rx="30" ry="9" stroke-dasharray="3 3"/>
      <path d="M60 110 v-28 M54 88 l6 -8 l6 8" class="nanquim"/><line x1="4" y1="96" x2="116" y2="96" stroke-dasharray="2 3"/>
      <ellipse cx="18" cy="74" rx="6" ry="4"/><ellipse cx="102" cy="72" rx="7" ry="4"/>
      <path d="M24 60 v-14 M28 60 v-10 M96 58 v-14 M92 60 v-10"/><text x="66" y="112" class="rot">lençol</text>`,
    craibeira: `<path d="M50 70 q-20 -10 -24 -36 q10 -10 22 -4 q4 -12 16 -10 q10 6 4 18 q14 2 10 18 q-10 12 -28 14z" class="nanquim"/>
      <path d="M50 70 q2 -18 8 -34 M50 70 q-10 -16 -18 -30 M50 70 q14 -10 22 -14"/>
      <path d="M50 70 l-6 40" class="nanquim"/>
      <g transform="translate(86 86)"><path d="M0 -18 l-6 14 h12z M0 18 l-6 -14 h12z M-18 0 l14 -6 v12z M18 0 l-14 -6 v12z M-12 -12 l12 6 M12 12 l-12 -6"/></g>`,
    ninho: `<path d="M30 6 q-6 50 0 110 M90 6 q6 50 0 110" class="nanquim"/>
      ${hach(32, 8, 8, 100, 2, 0)}<path d="M82 10 q2 50 0 100"/>
      <ellipse cx="60" cy="60" rx="14" ry="18" class="nanquim"/><ellipse cx="60" cy="62" rx="4" ry="5" class="nanquim"/>
      ${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<line x1="${60 + Math.cos(a) * 5}" y1="${62 + Math.sin(a) * 6}" x2="${60 + Math.cos(a) * 13}" y2="${60 + Math.sin(a) * 17}"/>`; }).join('')}
      <text x="64" y="94" class="rot">geoprópolis</text>`,
    abelha: `<ellipse cx="58" cy="64" rx="24" ry="13" class="nanquim"/>
      <path d="M46 52 v24 M56 51 v26 M66 52 v24"/>${hach(68, 54, 12, 20, 4, 0)}
      <circle cx="30" cy="60" r="9" class="nanquim"/><circle cx="27" cy="57" r="2"/>
      <path d="M24 52 q-6 -12 -2 -16 M28 51 q0 -12 6 -14"/>
      <path d="M50 52 q-4 -34 22 -32 q10 4 -6 32" /><path d="M58 52 q10 -24 34 -18 q6 8 -24 20"/>
      <path d="M42 74 l-6 14 M54 77 l-2 16 M66 76 l4 14"/><text x="72" y="104" class="rot">≈ 1 cm</text>`,
    serapilheira: `${[[20, 40, 20], [48, 34, -30], [78, 42, 60], [34, 56, -10], [66, 58, 40], [92, 56, -40]].map(([x, y, r]) =>
        `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-12 0 q12 -10 24 0 q-12 10 -24 0z"/><path d="M-12 0 h24"/></g>`).join('')}
      <line x1="6" y1="72" x2="114" y2="72" class="nanquim"/>${hach(8, 74, 104, 12, 30, 2)}
      <line x1="6" y1="88" x2="114" y2="88"/><path d="M14 96 q10 4 4 14 M40 94 q-6 8 2 16 M80 94 q8 6 2 16"/>
      <text x="6" y="70" class="rot">folhas</text><text x="6" y="116" class="rot">solo vivo</text>`,
    muda: `<path d="M36 112 l-6 -40 h60 l-6 40z" class="nanquim"/>${hach(34, 74, 52, 36, 12, 2)}
      <path d="M60 72 V30" class="nanquim"/>
      ${[[60, 34, -1], [60, 44, 1], [60, 54, -1], [60, 62, 1]].map(([x, y, s]) =>
        `<path d="M${x} ${y} q${s * 14} -10 ${s * 26} -4 q${-s * 12} 8 ${-s * 26} 4z"/>`).join('')}`,
    semente: `<path d="M10 40 q10 -10 20 0 q10 10 20 0 q10 -10 20 0 q10 10 20 0 q10 -10 18 0 v8 q-8 10 -18 0 q-10 -10 -20 0 q-10 10 -20 0 q-10 -10 -20 0 q-10 10 -20 0z" class="nanquim"/>
      <circle cx="30" cy="84" r="10" class="nanquim"/><circle cx="60" cy="88" r="10"/><circle cx="90" cy="84" r="10" class="nanquim"/>
      <path d="M26 82 q4 -4 8 0 M86 82 q4 -4 8 0"/><text x="40" y="112" class="rot">sementes achatadas</text>`,
    sombrite: `<path d="M8 30 h104 M8 30 v80 M112 30 v80 M60 30 v80" class="nanquim"/>
      ${Array.from({ length: 13 }, (_, i) => `<line x1="${8 + i * 8}" y1="30" x2="${8 + i * 8}" y2="38"/>`).join('')}
      <rect x="8" y="30" width="104" height="8"/>
      <path d="M24 8 l8 16 M56 4 v18 M88 8 l-6 16" stroke-dasharray="3 2"/>
      ${[20, 34, 48, 72, 86, 100].map(x => `<path d="M${x} 110 v-10 q-5 -4 -8 0 M${x} 102 q5 -5 8 0"/>`).join('')}`,
    tubete: `<path d="M8 50 h104 l-6 12 H14z" class="nanquim"/>
      ${[20, 36, 52, 68, 84, 100].map(x => `<path d="M${x - 6} 50 l6 54 l6 -54" /><path d="M${x} 50 v-14 q-6 -4 -8 2 M${x} 40 q6 -6 8 0"/>`).join('')}
      ${hach(14, 62, 92, 40, 20, 2)}`,
    galhos: `<path d="M60 116 V70 M60 70 q-6 -20 -30 -34 M60 70 q8 -24 30 -40 M60 84 q-18 -6 -40 -2 M60 80 q20 -2 44 4" class="nanquim"/>
      <path d="M30 36 l-10 -12 M30 36 l-4 -18 M90 30 l6 -16 M90 30 l14 -8 M20 82 l-12 -8 M104 84 l10 -10 M45 52 l-12 -2 M78 48 l12 2"/>
      ${[[20, 24], [26, 18], [96, 14], [104, 22], [8, 74], [114, 74]].map(([x, y]) => `<path d="M${x} ${y} l-3 -3 M${x} ${y} l3 -3"/>`).join('')}
      <path d="M40 116 h40"/>`,
    cerca: `<path d="M24 112 V36 l4 -6 l4 6 V112 M84 112 V40 l4 -6 l4 6 V112" class="nanquim"/>${hach(25, 40, 6, 70, 3, 0)}
      <path d="M4 52 q40 6 112 -2 M4 72 q40 6 112 -2 M4 92 q40 6 112 -2"/>
      ${[16, 46, 60, 104].map(x => `<path d="M${x} 50 l3 3 m-3 0 l3 -3 M${x + 4} 70 l3 3 m-3 0 l3 -3"/>`).join('')}<path d="M2 114 h116"/>`,
    aspersor: `<path d="M60 112 V54" class="nanquim"/><path d="M52 54 h16 l-3 -8 h-10z" class="nanquim"/>
      <path d="M60 46 q-30 -10 -48 6 M60 46 q30 -10 48 6 M60 46 q-14 -26 -34 -30 M60 46 q14 -26 34 -30" stroke-dasharray="2 5"/>
      ${[[20, 64], [30, 76], [92, 66], [100, 80], [40, 30], [80, 28], [16, 40], [104, 42]].map(([x, y]) => `<path d="M${x} ${y} q-2 4 0 6 q2 -2 0 -6z"/>`).join('')}
      <path d="M8 112 h104"/>`,
    carcara: `<path d="M30 96 q-6 -30 14 -48 q16 -12 34 -6 q10 4 12 14 q-2 10 -12 12 q-6 22 -26 30z" class="nanquim"/>
      <path d="M78 42 q10 -6 18 2 l-6 4 q-4 6 -10 4" class="nanquim"/><circle cx="84" cy="44" r="1.6"/>
      <path d="M70 40 q4 -8 12 -6 M44 56 q14 8 22 24 M40 66 q12 8 18 22"/>${hach(44, 60, 24, 30, 8, 4)}
      <path d="M30 96 l-12 14 M36 98 l-8 16 M52 98 v12 l-4 4 M60 96 v14 l4 4"/><path d="M40 114 h40" class="nanquim"/>`,
    placarest: `<path d="M56 112 V40 h8 V112" class="nanquim"/><rect x="26" y="16" width="68" height="34" rx="2" class="nanquim"/>
      <line x1="34" y1="26" x2="86" y2="26"/><line x1="34" y1="34" x2="78" y2="34"/><line x1="34" y1="42" x2="70" y2="42"/>
      <path d="M86 112 V82 M86 92 q-10 -6 -14 -2 M86 86 q10 -8 14 -2"/><path d="M8 112 h104"/>`
  };

  return {
    svg(tipo, soVetor) {
      if (ESBOCOS_IMAGEM[tipo] && !soVetor) return `<img src="${ESBOCOS_IMAGEM[tipo]}" alt="" class="esboco-img">`;
      const corpo = D[tipo] || `<circle cx="60" cy="60" r="30"/>`;
      return `<svg viewBox="0 0 120 120" class="esboco-svg" aria-hidden="true"><g filter="url(#lapis)">${corpo}</g></svg>`;
    }
  };
})();
