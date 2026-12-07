/* =====================================================================
   TRILHA_CONFIG — configuração central do jogo
   ---------------------------------------------------------------------
   Para usar as fotos reais da Fazenda Uruçu:
   1. Copie as fotos para  assets/fotos/  e  assets/drone/  (ao lado do index.html).
   2. Troque o campo `foto` de cada estação pelo nome real do arquivo.
   3. Ajuste x / y (em % da largura / altura da foto) de cada pista.
      Dica: abra "Ajustes → Calibrar coordenadas" e clique na foto;
      o jogo mostra (e copia) o x% / y% do ponto clicado.
   Se um arquivo não for encontrado, o jogo gera automaticamente uma
   cena provisória pintada, para que nada quebre durante os testes.
   ===================================================================== */

const TRILHA_CONFIG = {
  titulo: 'Detetive da Biodiversidade',
  subtitulo: 'Diário de Campo da Fazenda Uruçu',
  local: 'Reserva Legal · Craíbas, Alagoas',
  instituicao: 'Centro de Educação Ambiental Fazenda Uruçu · Mineração Vale Verde',

  /* Texturas opcionais (geradas no Gemini, por exemplo). null = textura procedural em CSS. */
  texturas: {
    couro: 'assets/texturas/couro.jpg',   // gerada no Gemini
    papel: 'assets/texturas/papel.jpg',   // gerada no Gemini
    mesa: 'assets/texturas/mesa.jpg'      // gerada no Gemini
  },

  /* Minimapa aéreo (fotos de drone DJI_0079 a DJI_0151). */
  drone: {
    imagem: 'assets/drone/20250508CL-359.jpg',   // FOTO REAL aérea (Drive: 20250508CL-359)
    legenda: 'Vista aérea da fazenda'
  },

  estacoes: [
    /* ---------------------------------------------------------------- */
    {
      id: 'portico',
      numero: 1,
      nome: 'Pórtico & Placa Educativa',
      foto: 'assets/fotos/20250508CL-366.jpg',      // FOTO REAL (CL-366, redimensionada)
      cenaProvisoria: 'portico',
      luz: { x: 85, y: 0 },
      mapa: { x: 50, y: 66 },
      intro: 'Todo detetive começa pela porta de entrada. A placa da trilha resume as leis que protegem esta Reserva Legal. Examine cada ícone.',
      entrada: 'Comecei pela porteira. Antes de procurar abelhas, li a placa inteira: fogo, caça, desmatamento. Se a mata queimar, some a despensa das Uruçus. Primeira suspeita anotada.',
      pistas: [
        { id: 'placa', traco: "o texto com os números das leis, no pé da placa", parecidos: ["Aviso de propriedade particular|um aviso com o nome do dono e \"não entre\"", "Placa de distância|uma seta com o nome da cidade e os quilômetros"],
           x: 23, y: 70, zoom: 3, esboco: 'placa', categoria: 'Legislação',
          nome: 'As leis da placa', cientifico: 'Lei nº 12.651/2012 e Lei nº 9.605/1998',
          dica: 'as letras pequenas no pé da placa',
          nota: 'Código Florestal: toda propriedade rural mantém uma Reserva Legal de vegetação nativa (na Caatinga, no mínimo 20% da área). Lei de Crimes Ambientais: pune quem a destrói.',
          curiosidade: 'A Reserva Legal não pode ser desmatada para uso comum, mas admite manejo sustentável com plano aprovado pelo órgão ambiental.' },
        { id: 'fogo', traco: "uma chama riscada", parecidos: ["Ícone: proibido jogar lixo|uma lata caindo na lixeira, riscada", "Ícone: proibido acampar|uma barraca riscada"],
           x: 18, y: 53, zoom: 7, esboco: 'fogo', categoria: 'Legislação',
          nome: 'Ícone: proibido fogo', cientifico: 'Lei nº 9.605/1998, art. 41',
          dica: 'o símbolo de chama',
          nota: 'Provocar incêndio em mata ou floresta é crime ambiental. Na seca, as folhas caídas viram combustível e o fogo se espalha rápido.',
          curiosidade: 'Muitas plantas da Caatinga não evoluíram com o fogo frequente: depois de um incêndio, a mata pode levar décadas para se recompor.' },
        { id: 'caca', traco: "espingarda e peixe riscados", parecidos: ["Ícone: proibido soltar animais|um bicho saindo de uma gaiola, riscado", "Ícone: proibido fogo|uma chama riscada"],
           x: 30, y: 53, zoom: 5, esboco: 'caca', categoria: 'Legislação',
          nome: 'Ícones: proibido caçar e pescar', cientifico: 'Lei nº 9.605/1998, arts. 29 e 34',
          dica: 'a espingarda e o peixe riscados',
          nota: 'Matar, perseguir ou capturar animais silvestres sem autorização é crime. A fauna é quem planta e poliniza a Caatinga.',
          curiosidade: 'Sem caça, aves e mamíferos voltam a espalhar sementes e controlar insetos: a fauna é a "equipe de manutenção" da mata.' },
        { id: 'acesso', traco: "uma pessoa caminhando, riscada", parecidos: ["Ícone: trilha sinalizada|um bonequinho de mochila, sem risco", "Ícone: proibido caçar|uma espingarda riscada"],
           x: 40, y: 53, zoom: 7, esboco: 'acesso', categoria: 'Legislação',
          nome: 'Ícone: acesso controlado', cientifico: 'Regras da Reserva',
          dica: 'uma pessoa caminhando, riscada',
          nota: 'Entrar só com autorização e andar só pela trilha evita pisoteio, novas picadas e perturbação dos ninhos.',
          curiosidade: 'Trilhas abertas sem controle compactam o solo e viram caminho para lixo, fogo e caça. Uma porteira fechada é proteção barata e eficaz.' },
        { id: 'porteira', traco: "madeira fechada por uma corrente", parecidos: ["Mata-burro|barras de ferro deitadas no chão da entrada", "Cerca de arame farpado|fios de arame esticados entre estacas"],
           x: 63, y: 62, zoom: 3.2, esboco: 'cercacactario', categoria: 'Legislação',
          vista: 'assets/fotos/20250508CL-361.jpg', foto: 'assets/fotos/20250508CL-361.jpg',   // aparece no ângulo de detalhe
          nome: 'Porteira com corrente', cientifico: 'Controle de acesso à Reserva',
          dica: 'a corrente que fecha a porteira de madeira',
          nota: 'A porteira fica fechada com corrente: é a regra do ícone ACESSO posta em prática. Só entra quem tem autorização.',
          curiosidade: 'Trilhas abertas sem controle compactam o solo e viram caminho para lixo, fogo e caça. Uma porteira fechada é proteção barata e eficaz.' },
        { id: 'desmate', traco: "uma árvore com machado, riscada", parecidos: ["Ícone: proibido fogo|uma chama riscada", "Ícone: proibido acampar|uma barraca riscada"],
           x: 48, y: 53, zoom: 7, esboco: 'machado', categoria: 'Legislação',
          nome: 'Ícone: proibido desmatar', cientifico: 'Código Florestal + Lei de Crimes Ambientais',
          dica: 'a árvore cortada',
          nota: 'Cortar a vegetação da Reserva Legal sem autorização é infração. Sem cobertura, o solo raso da Caatinga se perde com a primeira chuva forte.',
          curiosidade: 'A Caatinga é um bioma exclusivamente brasileiro: muitas espécies daqui não existem em nenhum outro lugar do mundo.' },
        { id: 'carcara', traco: "ave grande, de boné preto e cara alaranjada", parecidos: ["Gavião-carijó|ave menor, cinza e listrada, sem boné preto", "Urubu-de-cabeça-preta|ave toda preta, de cabeça pelada"],
           x: 50, y: 45, zoom: 3, esboco: 'carcara', categoria: 'Fauna',
          vista: 'assets/fotos/360-AUG_8999.jpg', foto: 'assets/fotos/360-AUG_8999.jpg',   // aparece num ângulo de detalhe
          nome: 'Carcará', cientifico: 'Caracara plancus',
          dica: 'a ave pousada no mourão da cerca',
          nota: 'Ave de rapina comum na Caatinga, vista nas cercas da fazenda. Caçador oportunista: come de insetos a pequenos vertebrados, e também carniça. Onde ele aparece, há presas de vários tamanhos.',
          curiosidade: 'Ao comer carniça, o carcará ajuda a limpar o ambiente e reduz a espalhação de doenças entre os animais.' }
      ],
      // Também vivem neste trecho, mas não aparecem nas fotos do acervo: entram no diário só como esboço.
      extras: [
        { id: 'seriema', esboco: 'seriema', categoria: 'Fauna', nome: 'Seriema', cientifico: 'Cariama cristata',
          nota: 'Ave de pernas longas que anda mais do que voa. Come insetos, lagartos e pequenas cobras; seu canto alto se ouve de longe ao amanhecer.' },
        { id: 'cachorromato', esboco: 'cachorromato', categoria: 'Fauna', nome: 'Cachorro-do-mato (raposa)', cientifico: 'Cerdocyon thous',
          nota: 'Onívoro: come frutos, insetos e pequenos animais. Ao comer frutos, espalha as sementes pela mata.' },
        { id: 'corujaburaqueira', esboco: 'corujaburaqueira', categoria: 'Fauna', nome: "Coruja-buraqueira", cientifico: "Athene cunicularia",
          nota: "Coruja pequena que vive em tocas no chão, muitas vezes cavadas por tatus. Caça de dia e de noite: come insetos, lagartixas e pequenos roedores." },
        { id: 'anupreto', esboco: 'anupreto', categoria: 'Fauna', nome: "Anu-preto", cientifico: "Crotophaga ani",
          nota: "Vive em bandos barulhentos nas bordas da mata e nos pastos. Come gafanhotos e carrapatos, e o bando divide um mesmo ninho." }
      ],
      observacoes: { clima: 'Céu com nuvens, sol forte entre elas', solo: 'Areia clara e compacta na entrada', croqui: 'Placa à esquerda da trilha; porteira com corrente' },
      diagnostico: {
        // Ligue cada papel à pista certa (as três são conferidas juntas)
        ligacoes: [
          { papel: "Sem esta regra, uma única faísca na seca apagaria anos de mata", pista: 'fogo' },
          { papel: "Sem esta regra, faltariam os bichos que plantam sementes pela mata", pista: 'caca' },
          { papel: "Esta pista diz quanto da fazenda precisa ficar de pé", pista: 'placa' }
        ],
        explicacao: 'A prevenção começa na entrada: quem conhece a lei e o porquê dela vira aliado da reserva.'
      },
      margem: "Fecho a porteira toda tarde. Já peguei gente querendo caçar tatu por aqui.",
      suspeitas: [{"suspeito": "invasor", "veredito": "descartado", "texto": "Porteira com corrente e regras na entrada: ninguém chega às caixas sem ser visto. E quem tirasse mel escondido levaria das caixas fortes também."}],
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'caatinga',
      numero: 2,
      nome: 'Trilha da Caatinga Arbórea',
      foto: 'assets/fotos/20250508CL-373-2.jpg',    // FOTO REAL (Drive: 20250508CL-373-2, redimensionada)
      cenaProvisoria: 'caatinga',
      luz: { x: 50, y: 0 },
      mapa: { x: 30, y: 42 },
      intro: 'Galhos cinzentos, cactos verdes e chão de areia. Parece morta, mas a Caatinga só está economizando água. Procure as provas.',
      entrada: 'A trilha parece seca, galhos sem folha. Mas a mata não está morta, está economizando. Fiquei pensando: na seca, onde as abelhas acham comida?',
      pistas: [
        { id: 'mandacaru', traco: "colunas grossas que abrem braços como um candelabro", parecidos: ["Facheiro|colunas finas que sobem juntas, sem braços abertos", "Xique-xique|cacto rasteiro, de ramos deitados no chão"],
           x: 21, y: 36, zoom: 2.6, esboco: 'mandacaru', categoria: 'Flora',
          nome: 'Mandacaru', cientifico: 'Cereus jamacaru',
          dica: 'um cacto alto em forma de candelabro',
          nota: 'Cacto colunar que armazena água no caule. A flor branca abre à noite e é visitada por mariposas e morcegos; o fruto vermelho alimenta aves.',
          curiosidade: 'Na seca, sertanejos usam o caule sem espinhos como alimento de emergência para o gado: sinal de quanta água ele guarda.' },
        { id: 'caducifolia', traco: "galhos inteiros e cinzentos, só sem folhas", parecidos: ["Árvores mortas por queimada|troncos pretos e chamuscados", "Árvores cortadas|tocos baixos com marca de machado"],
           x: 52, y: 24, zoom: 2.4, esboco: 'galhos', categoria: 'Flora',
          nome: 'Árvores sem folhas', cientifico: 'Vegetação caducifólia',
          dica: 'o teto de galhos cinzentos',
          nota: 'Na seca, as árvores derrubam as folhas para não perder água. Não estão mortas: com a primeira chuva, a mata fica verde em poucos dias.',
          curiosidade: 'Sem folhas, a árvore quase não transpira. Algumas espécies, como a imburana, fazem fotossíntese pela casca esverdeada enquanto esperam a chuva.' },
        { id: 'touceira', traco: "um grupo de cactos de colunas, entre as árvores", parecidos: ["Palmatória|raquetes achatadas, não colunas", "Macambira|folhas longas e espinhosas, como as do abacaxi"],
           x: 66, y: 44, zoom: 2.6, esboco: 'xiquexique', categoria: 'Flora',
          nome: 'Cactos entre as árvores', cientifico: 'Cactaceae',
          dica: 'o grupo de cactos à direita da trilha',
          nota: 'Cactos e árvores dividem o espaço: a sombra dos galhos protege os cactos jovens, e os cactos guardam água o ano inteiro para a fauna.',
          curiosidade: 'Os frutos dos cactos amadurecem justamente na estação seca, quando quase nada mais oferece alimento para aves e lagartos.' },
        { id: 'trilha', traco: "areia fina e solta no caminho, boa para pegadas", parecidos: ["Leito de riacho seco|pedras roladas e areia em faixa", "Aceiro contra fogo|faixa larga de terra raspada, sem nenhuma planta"],
           x: 47, y: 74, zoom: 3, esboco: 'tatu', categoria: 'Fauna',
          nome: 'Chão arenoso da trilha', cientifico: 'Onde ficam os rastros (ex.: tatu-peba, Euphractus sexcinctus)',
          dica: 'a areia do caminho',
          nota: 'Areia macia guarda pegadas. É aqui que se procuram rastros de tatu-peba, com garras longas, e caminhos de preá sob as moitas.',
          curiosidade: 'Pegadas contam histórias: tamanho, número de dedos e marcas de garra indicam a espécie, e a borda nítida mostra que o rastro é recente.' },
        { id: 'rebrota', traco: "folhas novas, de um verde bem claro", parecidos: ["Capim de pasto|um tapete uniforme de capim plantado", "Folhas secas caídas|folhas marrons e enroladas no chão"],
           x: 84, y: 72, zoom: 3, esboco: 'muda', categoria: 'Flora',
          nome: 'Rebrota verde', cientifico: 'Ervas e arbustos do sub-bosque',
          dica: 'as folhas novas na beira do caminho',
          nota: 'As primeiras folhas depois da chuva. Brotam rápido, florescem e alimentam abelhas e outros insetos antes que o solo seque de novo.',
          curiosidade: 'Ervas de ciclo curto germinam, florescem e deixam sementes em poucas semanas: a estratégia de quem vive entre uma chuva e outra.' },
        { id: 'folhico', traco: "folhas e galhos secos cobrindo o chão", parecidos: ["Cinzas de queimada|pó cinza e galhos pretos", "Lixo na trilha|plástico e restos que não são da mata"],
           amostra: 'Envelope: folhiço da caatinga', x: 31, y: 78, zoom: 3, esboco: 'serapilheira', categoria: 'Solo',
          nome: 'Folhiço na borda da trilha', cientifico: 'Serapilheira da Caatinga',
          dica: 'os galhos e folhas secas na beira do caminho',
          nota: 'As folhas que caíram na seca cobrem o solo, seguram a pouca umidade e viram adubo. Também são combustível: por isso fogo aqui é tão perigoso.',
          curiosidade: 'Fungos, cupins e outros pequenos decompositores transformam o folhiço em nutrientes que voltam para as raízes.' },
      ],
      // Também vivem neste trecho, mas não aparecem nas fotos do acervo: entram no diário só como esboço.
      extras: [
        { id: 'umbuzeiro', esboco: 'umbuzeiro', categoria: 'Flora',
          nome: 'Umbuzeiro', cientifico: 'Spondias tuberosa',
          dica: 'uma copa baixa e larga entre as árvores',
          nota: 'Guarda água em xilopódios, batatas nas raízes que funcionam como cisternas subterrâneas. Assim atravessa secas de muitos meses e ainda dá o umbu.',
          curiosidade: 'Os xilopódios são tão ricos em água que, em secas extremas, já foram usados pelo sertanejo para matar a sede.' },
        { id: 'juazeiro', esboco: 'juazeiro', categoria: 'Flora',
          nome: 'Juazeiro', cientifico: 'Sarcomphalus joazeiro',
          dica: 'a copa que continua verde na estiagem',
          nota: 'Árvore perenifólia: mantém as folhas mesmo na seca, porque suas raízes profundas alcançam água que outras plantas não alcançam.',
          curiosidade: 'Por ficar verde o ano todo, o juazeiro é ponto de encontro de aves, insetos e mamíferos quando o resto da mata está seco.' },
        { id: 'prea', esboco: 'prea', categoria: 'Fauna',
          nome: 'Preá', cientifico: 'Galea spixii',
          dica: 'as moitas na borda da trilha',
          nota: 'Pequeno roedor sem cauda que vive escondido nas moitas. Os sinais são corredores batidos no capim e fezes em pelotas na borda do caminho.',
          curiosidade: 'O preá é base da cadeia alimentar: gaviões, raposas, cobras e gatos-do-mato dependem dele. Onde há preá, há predador.' },
        { id: 'tatupeba', esboco: 'tatu', categoria: 'Fauna', nome: 'Tatu-peba', cientifico: 'Euphractus sexcinctus',
          nota: 'Cava tocas com garras fortes e, ao revirar a terra, areja o solo. Onívoro, procura insetos, raízes e frutos.' },
        { id: 'catingueira', esboco: 'catingueira', categoria: 'Flora', nome: 'Catingueira', cientifico: 'Cenostigma pyramidale',
          nota: 'Uma das árvores mais comuns da Caatinga e das primeiras a brotar com a chuva. Suas flores amarelas alimentam abelhas.' },
        { id: 'imburana', esboco: 'imburana', categoria: 'Flora', nome: 'Imburana-de-cambão', cientifico: 'Commiphora leptophloeos',
          nota: 'A casca se solta em lâminas finas como papel. Perde as folhas na seca e guarda água no tronco.' },
        { id: 'calango', esboco: 'calango', categoria: 'Fauna', nome: 'Calango', cientifico: 'Tropidurus hispidus',
          nota: 'Lagarto comum sobre pedras e troncos. Toma sol para se aquecer e caça insetos.' },
        { id: 'teiu', esboco: 'teiu', categoria: 'Fauna', nome: 'Teiú', cientifico: 'Salvator merianae',
          nota: 'O maior lagarto da região. Onívoro, come ovos, frutos e pequenos animais, e ajuda a espalhar sementes.' },
        { id: 'favela', esboco: 'favela', categoria: 'Flora', nome: "Favela (faveleira)", cientifico: "Cnidoscolus quercifolius",
          nota: "Árvore da Caatinga com folhas recortadas e pelos que queimam a pele. Suas sementes, ricas em óleo, alimentam aves e roedores na seca." },
        { id: 'tatubola', esboco: 'tatubola', categoria: 'Fauna', nome: "Tatu-bola", cientifico: "Tolypeutes tricinctus",
          nota: "O único tatu que se fecha por inteiro numa bola. Vive quase só no Brasil, sobretudo na Caatinga, e está ameaçado de extinção." },
        { id: 'tamandua', esboco: 'tamandua', categoria: 'Fauna', nome: "Tamanduá-mirim", cientifico: "Tamandua tetradactyla",
          nota: "Usa a língua comprida para comer formigas e cupins. Tem um \"colete\" escuro e uma cauda que se enrola nos galhos para subir em árvores." },
        { id: 'gatodomato', esboco: 'gatodomato', categoria: 'Fauna', nome: "Gato-do-mato", cientifico: "Leopardus sp. (gato-do-mato-pequeno)",
          nota: "Felino do tamanho de um gato doméstico, de manchas em roseta. Caça à noite pequenos roedores e aves, e está ameaçado pela perda da mata." }
      ],
      observacoes: { clima: 'Seco, sem folhas no dossel; brotos após chuva recente', solo: 'Arenoso, solto, bom para rastros', croqui: 'Trilha estreita; cactos dos dois lados' },
      diagnostico: {
        // Ligue cada papel à pista certa (as três são conferidas juntas)
        ligacoes: [
          { papel: "Mostra que a mata não morreu: só parou de gastar água", pista: 'caducifolia' },
          { papel: "Prova que choveu há pouco tempo neste trecho", pista: 'rebrota' },
          { papel: "Se pegasse fogo aqui, seria por isto que ele correria tão rápido", pista: 'folhico' }
        ],
        explicacao: 'A Caatinga não morre na seca, ela economiza. Galhos sem folhas e rebrota são sinais de mata saudável.'
      },
      margem: "Na seca de 98 pensei que a mata tinha morrido. Choveu em março e, em uma semana, estava tudo verde.",
      suspeitas: [{"suspeito": "fogo", "veredito": "descartado", "texto": "O folhiço está inteiro e há rebrota verde: nenhuma marca de queimada na trilha."}],
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'agua',
      numero: 3,
      nome: "Olho d'Água, Mata Ciliar & Polinizadores",
      foto: 'assets/fotos/413-AUG_9319.jpg',        // FOTO REAL (Drive: 413-AUG_9319, redimensionada)
      cenaProvisoria: 'agua',
      luz: { x: 50, y: 0 },
      mapa: { x: 78, y: 48 },
      intro: 'A água do olho d’água corre protegida pela mata. É aqui, entre flores e árvores grandes, que vivem as abelhas que dão nome à fazenda.',
      entrada: 'Ouvi a água antes de ver. Aqui tudo é mais verde, e vi abelhas indo e voltando. Abelha também bebe água. Será que a colônia fraca está longe demais disto?',
      pistas: [
        { id: 'curso-agua', traco: "água correndo entre pedras e mata", parecidos: ["Açude|água parada e larga, sem correnteza", "Cacimba|um buraco cavado com água no fundo"],
           x: 50, y: 74, zoom: 2.4, esboco: 'nascente', categoria: 'Água',
          nome: "Curso d'água", cientifico: 'APP — Código Florestal, art. 4º',
          dica: 'a água corrente',
          nota: 'A água que brota do olho d’água corre pela mata. Em volta de nascentes e olhos d’água perenes, a APP é um raio de 50 m; na margem de rios com até 10 m de largura, uma faixa de 30 m.',
          curiosidade: 'A faixa de mata em volta da água filtra sedimentos e agrotóxicos antes que cheguem ao riacho.' },
        { id: 'mataciliar', traco: "copas fechadas e verdes na beira da água", parecidos: ["Pasto com árvores isoladas|capim aberto e poucas árvores separadas", "Plantio de eucalipto|troncos retos e iguais em fileira"],
           x: 80, y: 30, zoom: 2.2, esboco: 'craibeira', categoria: 'Flora',
          nome: 'Mata ciliar', cientifico: 'Vegetação de margem (ex.: craibeira, Tabebuia aurea)',
          dica: 'as copas fechadas na margem',
          nota: 'Copas fechadas sombreiam a água e oferecem flores, frutos e ocos para a fauna. A craibeira, típica das margens, é a árvore que dá nome a Craíbas.',
          curiosidade: 'A mata ciliar funciona como corredor: animais atravessam a paisagem por ela, ligando trechos de mata separados.' },
        { id: 'margem', traco: "barranco coberto de capim denso", parecidos: ["Barranco erodido|terra exposta, desmoronando", "Prainha de areia|areia sem plantas na beira da água"],
           amostra: 'Torrão de solo da margem', x: 18, y: 44, zoom: 2.6, esboco: 'serapilheira', categoria: 'Solo',
          nome: 'Margem coberta', cientifico: 'Proteção contra erosão',
          dica: 'o capim denso no barranco',
          nota: 'Raízes amarram o barranco. Sem essa cobertura, a chuva leva terra para o leito e o riacho assoreia.',
          curiosidade: 'Capim e raízes reduzem a velocidade da enxurrada; a água infiltra no solo em vez de arrastar a terra para o leito.' },
        { id: 'cerca', traco: "mourões de madeira na margem", parecidos: ["Cerca elétrica|fios finos com isoladores brancos", "Ponte de madeira|tábuas atravessando a água"],
           x: 32, y: 37, zoom: 4, esboco: 'cerca', categoria: 'Legislação',
          nome: 'Cerca de isolamento', cientifico: 'Proteção da APP',
          dica: 'mourões na margem esquerda',
          nota: 'Cercar a margem impede que o gado pisoteie o barranco e beba direto no riacho, e deixa a vegetação se regenerar.',
          curiosidade: 'Isolar a APP é uma das formas mais baratas de restauração: muitas vezes a vegetação volta sozinha quando o pisoteio para.' },
        { id: 'ninho', traco: "discos de cria no meio e potes de cera em volta", parecidos: ["Vespeiro|favos de papel cinzento, pendurados", "Cupinzeiro|terra dura com galerias, sem potes"],
           amostra: 'Lâmina: geoprópolis', x: 45, y: 55, zoom: 3, esboco: 'ninho', categoria: 'Fauna',
          vista: 'assets/fotos/385-AUG_9153.jpg', foto: 'assets/fotos/385-AUG_9153.jpg',
          nome: 'Ninho de abelha sem ferrão', cientifico: 'Meliponíneos, como a Uruçu (Melipona scutellaris)',
          dica: 'os discos de cria no centro',
          nota: 'Discos de cria no centro e potes de cerume com mel e pólen ao redor. Precisam de mata com árvores grandes e flores o ano todo.',
          curiosidade: 'Abelhas sem ferrão fecham a entrada com resina e barro (geoprópolis), que protege a colônia contra invasores e mudanças de temperatura.' },
        { id: 'caixas-meliponario', traco: "caixas baixas de madeira numa prateleira", parecidos: ["Colmeias de abelha-europeia|caixas altas com quadros, para abelhas com ferrão", "Caixotes de feira|caixas vazadas para frutas"],
           x: 62, y: 50, zoom: 3, esboco: 'abelha', categoria: 'Fauna',
          vista: 'assets/fotos/375-AUG_9066.jpg', foto: 'assets/fotos/375-AUG_9066.jpg',
          nome: 'Meliponário', cientifico: 'Criação racional de abelhas nativas',
          dica: 'as caixas de madeira na prateleira',
          nota: 'Caixas de madeira abrigam colônias de abelhas sem ferrão. Perto da mata ciliar, as campeiras acham flores e água, e polinizam as nativas.',
          curiosidade: 'Criar abelhas nativas (meliponicultura) gera mel e renda sem desmatar, e ainda aumenta a polinização da vegetação ao redor.' }
      ],
      // Também vivem neste trecho, mas não aparecem nas fotos do acervo: entram no diário só como esboço.
      extras: [
        { id: 'craibeira', esboco: 'craibeira', categoria: 'Flora', nome: 'Craibeira', cientifico: 'Tabebuia aurea',
          nota: 'Ipê de flores amarelas típico das margens de rios; as raízes seguram o barranco. O nome da cidade, Craíbas, vem dela.' },
        { id: 'camaleao', esboco: 'camaleao', categoria: 'Fauna', nome: 'Camaleão (iguana)', cientifico: 'Iguana iguana',
          nota: 'No Nordeste, a iguana é chamada de camaleão; o camaleão verdadeiro vive na África. Herbívora, vive em árvores perto da água e nada bem.' },
        { id: 'sagui', esboco: 'sagui', categoria: 'Fauna', nome: 'Sagui-de-tufo-branco', cientifico: 'Callithrix jacchus',
          nota: 'Pequeno primata que vive em grupo. Come frutos, insetos e a goma das árvores, que raspa com os dentes.' },
        { id: 'mulungu', esboco: 'mulungu', categoria: 'Flora', nome: "Mulungu", cientifico: "Erythrina velutina",
          nota: "Árvore de tronco com acúleos que floresce sem folhas, em cachos vermelhos. Beija-flores e outras aves bebem seu néctar na seca." }
      ],
      observacoes: { clima: 'Úmido e sombreado sob a mata', solo: 'Escuro, rico em matéria orgânica', croqui: 'Riacho correndo; margem esquerda cercada' },
      diagnostico: {
        // Ligue cada papel à pista certa (as três são conferidas juntas)
        ligacoes: [
          { papel: "Se este barranco desmoronasse, o riacho ficaria barrento", pista: 'margem' },
          { papel: "Sem ela, os bois desceriam para beber e o capim do barranco sumiria", pista: 'cerca' },
          { papel: "Sem estas copas, a água esquentaria e as abelhas perderiam flores perto de onde bebem", pista: 'mataciliar' }
        ],
        explicacao: 'Água, mata e polinizadores formam um só sistema: proteger um protege todos.'
      },
      margem: "Antes da cerca, o gado descia aqui e o barranco virava lama.",
      suspeitas: [{"suspeito": "sede", "veredito": "descartado", "texto": "O curso d’água corre perto do meliponário o ano todo, protegido pela mata ciliar. Água não falta às abelhas."}],
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'viveiro',
      numero: 4,
      nome: 'Viveiro de Mudas & Restauração',
      foto: 'assets/fotos/386-AUG_9186.jpg',        // FOTO REAL (Drive: 386-AUG_9186, redimensionada)
      cenaProvisoria: 'viveiro',
      luz: { x: 62, y: 0 },
      mapa: { x: 70, y: 60 },
      intro: 'Sob a tela de sombreamento, a reserva produz o próprio futuro: mudas nativas que vão recuperar áreas degradadas.',
      entrada: 'Debaixo da tela, centenas de mudas. Cada uma pode virar árvore com flor, oco e resina daqui a alguns anos. Se faltam flores perto do meliponário, a resposta pode estar plantada aqui.',
      pistas: [
        { id: 'sombrite', traco: "tela escura esticada sobre postes", parecidos: ["Lona transparente|cobertura clara que deixa passar todo o sol", "Telhado de palha|cobertura grossa de folhas secas"],
           x: 45, y: 20, zoom: 2.4, esboco: 'sombrite', categoria: 'Restauração',
          nome: 'Tela de sombreamento', cientifico: 'Sombrite',
          dica: 'a cobertura escura no alto',
          nota: 'Filtra parte do sol, porque muda jovem não aguenta sol pleno. Antes do plantio, passa pela rustificação: aos poucos, sol direto.',
          curiosidade: 'A porcentagem da tela indica quanto de luz ela barra: o viveirista escolhe conforme a espécie e a fase da muda.' },
        { id: 'irrigacao', traco: "cano fino que espalha gotas no alto", parecidos: ["Gotejador|mangueira no chão soltando uma gota por vez", "Regador manual|balde com bico, carregado na mão"],
           x: 75, y: 46, zoom: 4, esboco: 'aspersor', categoria: 'Água',
          nome: 'Irrigação por aspersão', cientifico: 'Manejo da água no viveiro',
          dica: 'um cano fino que espalha gotas',
          nota: 'Aspersores molham as mudas em gotas finas. Regar nas horas frescas reduz a perda por evaporação: água é recurso precioso no semiárido.',
          curiosidade: 'Muda bem regada no viveiro, mas aos poucos acostumada a menos água, sobrevive melhor no campo.' },
        { id: 'leguminosas', traco: "mudas de folhas miúdas e recortadas", parecidos: ["Mudas de cacto|mudas gordas e espinhosas", "Mudas de capim|folhas finas e compridas como fitas"],
           amostra: 'Muda nativa (leguminosa)', x: 33, y: 64, zoom: 2.6, esboco: 'muda', categoria: 'Restauração',
          nome: 'Mudas de leguminosas', cientifico: 'Fabaceae nativas (angico, jurema...)',
          dica: 'as mudas maiores, de folhas miúdas',
          nota: 'Folhas compostas e delicadas. Muitas leguminosas se associam a bactérias que fixam nitrogênio e enriquecem o solo degradado.',
          curiosidade: 'Os nódulos nas raízes das leguminosas abrigam bactérias que transformam o nitrogênio do ar em adubo natural.' },
        { id: 'canteiros', traco: "fileiras de mudas em recipientes iguais", parecidos: ["Horta de verduras|canteiros de alface e couve no chão", "Pilha de adubo|monte escuro de folhas apodrecendo"],
           x: 80, y: 74, zoom: 2.8, esboco: 'tubete', categoria: 'Restauração',
          nome: 'Canteiros de mudas', cientifico: 'Produção em escala',
          dica: 'as fileiras de mudas à direita',
          nota: 'Mudas organizadas por espécie e idade em canteiros elevados, com raízes arejadas. Cada lote é identificado com espécie e data.',
          curiosidade: 'Canteiros elevados deixam as raízes "podarem" no ar ao saírem do recipiente, evitando que enrolem e formem um nó.' },
        { id: 'recipientes', traco: "muda num recipiente preto, com terra", parecidos: ["Saco de adubo|saco fechado, sem planta", "Vaso de cerâmica|vaso de barro com planta de enfeite"],
           x: 50, y: 78, zoom: 3, esboco: 'placarest', categoria: 'Restauração',
          vista: 'assets/fotos/397-AUG_9220.jpg', foto: 'assets/fotos/397-AUG_9220.jpg',
          nome: 'Mudas prontas para o campo', cientifico: 'Recipientes com substrato',
          dica: 'o recipiente preto com a muda',
          nota: 'Cada muda cresce no próprio recipiente com substrato e composto. Depois vai para áreas degradadas, misturando pioneiras e tardias.',
          curiosidade: 'Plantar no início das chuvas dá à muda meses de água para firmar as raízes antes da próxima seca.' }
      ],
      // Também vivem neste trecho, mas não aparecem nas fotos do acervo: entram no diário só como esboço.
      extras: [
        { id: 'angico', esboco: 'semente', categoria: 'Restauração',
          nome: 'Sementes e vagens de Angico', cientifico: 'Anadenanthera colubrina',
          dica: 'a bancada de preparo de sementes',
          nota: 'Coleta: vagens maduras, quando começam a abrir na árvore. Beneficiamento: secar à sombra e separar as sementes. A semente germina rápido e quase não tem dormência; outras nativas precisam de lixa ou água morna para "acordar".',
          curiosidade: 'O angico rebrota bem depois de cortes e cresce rápido, por isso é muito usado para recobrir áreas degradadas da Caatinga.' },
        { id: 'aroeira', esboco: 'aroeira', categoria: 'Flora', nome: 'Aroeira-do-sertão', cientifico: 'Astronium urundeuva',
          nota: 'Árvore de madeira muito resistente, que foi intensamente explorada no passado. Produzir mudas dela ajuda a devolver a espécie à Caatinga.' },
        { id: 'iperoxo', esboco: 'iperoxo', categoria: 'Flora', nome: 'Ipê-roxo', cientifico: 'Handroanthus impetiginosus',
          nota: 'Floresce sem folhas no fim da seca, e as flores alimentam abelhas e beija-flores. Boa espécie para a restauração.' },
        { id: 'pauferro', esboco: 'pauferro', categoria: 'Flora', nome: 'Pau-ferro (jucá)', cientifico: 'Libidibia ferrea',
          nota: 'Madeira duríssima, daí o nome. Tronco liso e manchado; as vagens escuras alimentam a fauna.' },
        { id: 'barriguda', esboco: 'barriguda', categoria: 'Flora', nome: 'Barriguda', cientifico: 'Ceiba glaziovii',
          nota: 'O tronco em forma de barril armazena água. Os frutos soltam sementes envoltas em paina, que o vento espalha.' },
        { id: 'barauna', esboco: 'barauna', categoria: 'Flora', nome: "Baraúna", cientifico: "Schinopsis brasiliensis",
          nota: "Árvore de madeira duríssima, tão cortada no passado que ficou rara em muitas áreas. As sementes têm uma asa e voam com o vento." },
        { id: 'pereiro', esboco: 'pereiro', categoria: 'Flora', nome: "Pereiro", cientifico: "Aspidosperma pyrifolium",
          nota: "O fruto lembra uma pera e, ao secar, se abre e solta sementes com uma asa redonda, levadas pelo vento. Suas flores brancas perfumam a Caatinga." },
        { id: 'jurubeba', esboco: 'jurubeba', categoria: 'Flora', nome: "Jurubeba", cientifico: "Solanum paniculatum",
          nota: "Arbusto espinhoso de flores em estrela e frutinhos redondos, que nasce rápido em áreas abertas e ajuda a cobrir o solo." }
      ],
      observacoes: { clima: 'Meia-sombra sob a tela; irrigação ligada', solo: 'Substrato com composto nos recipientes', croqui: 'Fileiras por espécie; tela sobre postes' },
      diagnostico: {
        // Ligue cada papel à pista certa (as três são conferidas juntas)
        ligacoes: [
          { papel: "Sem ela, as folhas novas queimariam no sol do meio-dia", pista: 'sombrite' },
          { papel: "Estas mudas deixam a terra pobre mais fértil para as que vierem depois", pista: 'leguminosas' },
          { papel: "Mostra que o viveiro gasta água com cuidado", pista: 'irrigacao' }
        ],
        explicacao: 'Restaurar é devolver a mata que existia, com polinizadores e dispersores juntos.'
      },
      margem: "Gosto de plantar ipê perto das caixas: dá flor no fim da seca, quando a abelha mais precisa.",
      suspeitas: [{"suspeito": "longe", "veredito": "pista", "texto": "No caderno do viveiro: as últimas mudas floríferas foram plantadas em volta das caixas 1 e 2. Nenhuma perto da caixa 3."}],
    },
    /* ---------------------------------------------------------------- */
    {
      id: 'cactario',
      numero: 5,
      nome: 'Cactário',
      foto: 'assets/fotos/20250508CL-328.jpg',      // FOTO REAL (Drive: 20250508CL-328)
      cenaProvisoria: 'caatinga',
      luz: { x: 60, y: 0 },
      mapa: { x: 40, y: 62 },                       // posição aproximada: conferir
      intro: 'Uma coleção viva de cactos da Caatinga, cercada e cuidada. Aqui cada espinho e cada fruto conta como a vida se vira com pouca água.',
      entrada: 'Os cactos estavam cheios de frutos roxos: sinal de flores que já foram visitadas. Quem poliniza à noite são os morcegos. E de dia? Preciso descobrir.',
      pistas: [
        { id: 'facheiro', traco: "moita de colunas finas que sobem juntas", parecidos: ["Mandacaru|colunas grossas que abrem braços como candelabro", "Coroa-de-frade|cacto redondo, com uma coroa de pelos no topo"],
           x: 45, y: 40, zoom: 2.4, esboco: 'facheiro', categoria: 'Flora',
          nome: 'Cacto colunar ramificado', cientifico: 'Pilosocereus sp. (facheiro — confirmar espécie)',
          dica: 'a moita de colunas finas que sobem juntas',
          nota: 'Dezenas de ramos nascem da base e sobem lado a lado. As flores abrem à noite e são visitadas por morcegos.',
          curiosidade: 'Perto das pontas, os ramos têm tufos de pelos que protegem os botões de flor do sol forte.' },
        { id: 'frutoscacto', traco: "bolinhas roxas presas aos ramos", parecidos: ["Botões de flor|pontas fechadas e peludas, sem polpa", "Ninho de passarinho|tufo de gravetos preso entre os ramos"],
           amostra: 'Envelope: sementes de cacto', x: 36, y: 25, zoom: 4, esboco: 'frutocacto', categoria: 'Flora',
          nome: 'Frutos roxos', cientifico: 'Frutos de cacto colunar',
          dica: 'bolinhas escuras presas aos ramos',
          nota: 'Frutos arredondados, de polpa cheia de sementes pequenas e pretas. Amadurecem quando quase nada mais oferece alimento.',
          curiosidade: 'Aves e morcegos comem a polpa e espalham as sementes longe da planta-mãe: são os "jardineiros" do cactário.' },
        { id: 'cactojovem', traco: "colunas baixas e azuladas, com poucos braços", parecidos: ["Coroa-de-frade|cacto redondo e baixo, com coroa vermelha", "Xique-xique|ramos tortos deitados no chão"],
           x: 28, y: 82, zoom: 3, esboco: 'cactojovem', categoria: 'Flora',
          nome: 'Cactos jovens', cientifico: 'Cereus jamacaru (mandacaru)',
          dica: 'as colunas baixas e azuladas na frente',
          nota: 'Mandacarus ainda baixos, com poucos braços. As raízes são rasas e espalhadas, para beber a chuva assim que ela cai.',
          curiosidade: 'Um mandacaru leva muitos anos para formar o candelabro: arrancar cactos jovens apaga décadas de crescimento.' },
        { id: 'jurema', traco: "copa de folhinhas recortadas sobre os cactos", parecidos: ["Juazeiro|copa densa de folhas largas e brilhantes", "Umbuzeiro|copa baixa e larga, em forma de guarda-chuva"],
           x: 65, y: 22, zoom: 2.6, esboco: 'jurema', categoria: 'Flora',
          nome: 'Árvore de folhas miúdas', cientifico: 'Leguminosa (ex.: jurema-preta, Mimosa tenuiflora — confirmar)',
          dica: 'a copa de folhinhas recortadas sobre os cactos',
          nota: 'Folhas divididas em folíolos minúsculos perdem pouca água. A sombra leve protege os cactos jovens do sol mais forte.',
          curiosidade: 'Leguminosas pioneiras como a jurema-preta estão entre as primeiras a recolonizar áreas degradadas da Caatinga.' },
        { id: 'cercacactario', traco: "estacas listradas ligadas por corrente", parecidos: ["Cerca de arame farpado|fios de arame com farpas", "Cerca viva|uma fileira de arbustos plantados"],
           x: 12, y: 64, zoom: 4, esboco: 'cercacactario', categoria: 'Legislação',
          nome: 'Cerca do cactário', cientifico: 'Proteção da coleção',
          dica: 'estacas listradas com corrente',
          nota: 'A cerca de corrente marca a coleção e evita pisoteio. Retirar plantas nativas de área protegida sem autorização é infração ambiental.',
          curiosidade: 'Cactos são muito procurados para ornamentação; a coleta ilegal na natureza ameaça várias espécies brasileiras.' },
        { id: 'solovermelho', traco: "terra avermelhada, com pedregulhos", parecidos: ["Areia de rio|areia clara e solta, de grãos redondos", "Terra preta de mata|terra escura e fofa, cheia de folhas"],
           amostra: 'Amostra de solo vermelho', x: 82, y: 76, zoom: 3, esboco: 'solovermelho', categoria: 'Solo',
          nome: 'Solo avermelhado', cientifico: 'Solo raso e pedregoso',
          dica: 'a terra vermelha à direita',
          nota: 'A cor vem do ferro oxidado. É raso e drena rápido: a água some em poucas horas, e só plantas que guardam água resistem.',
          curiosidade: 'Por ser raso, esse solo se perde fácil com a erosão; a cobertura de plantas e folhas é o que o mantém no lugar.' }
      ],
      // Também vivem neste trecho, mas não aparecem nas fotos do acervo: entram no diário só como esboço.
      extras: [
        { id: 'coroafrade', esboco: 'coroafrade', categoria: 'Flora', nome: 'Coroa-de-frade', cientifico: 'Melocactus sp.',
          nota: 'Cacto redondo que, adulto, forma no topo uma "coroa" de pelos. É dela que saem as flores e os frutos, comidos por aves e lagartos.' },
        { id: 'corrupiao', esboco: 'corrupiao', categoria: 'Fauna', nome: 'Corrupião (sofrê)', cientifico: 'Icterus jamacaii',
          nota: 'Ave preta e laranja muito conhecida no Nordeste. Come frutos de cactos e espalha as sementes pela Caatinga.' },
        { id: 'morcegobf', esboco: 'morcegobf', categoria: 'Fauna', nome: 'Morcego-beija-flor', cientifico: 'Glossophaga soricina',
          nota: 'Visita flores à noite com a língua longa e poliniza o mandacaru e outros cactos.' },
        { id: 'beijaflor', esboco: 'beijaflor', categoria: 'Fauna', nome: "Beija-flor", cientifico: "Família Trochilidae",
          nota: "Bate as asas tão rápido que fica parado no ar. Visita flores de cactos e de árvores da Caatinga, levando pólen de uma flor a outra." }
      ],
      observacoes: { clima: 'Sol forte, céu aberto, sombra só sob a árvore', solo: 'Vermelho, raso, com pedregulhos', croqui: 'Moita de cactos no centro; cerca de corrente à esquerda' },
      diagnostico: {
        // Ligue cada papel à pista certa (as três são conferidas juntas)
        ligacoes: [
          { papel: "Quando nada mais dá comida na seca, aves e morcegos vêm buscar isto", pista: 'frutoscacto' },
          { papel: "Os cactos baixinhos crescem melhor por causa dela", pista: 'jurema' },
          { papel: "Se ficasse descoberto, uma chuva forte o levaria embora", pista: 'solovermelho' }
        ],
        explicacao: 'Uma coleção viva guarda diversidade, ensina e serve de banco de sementes para a restauração.'
      },
      margem: "Morcego visita o mandacaru de noite. Já fiquei acordado para ver.",
      suspeitas: [{"suspeito": "seca", "veredito": "descartado", "texto": "Mesmo na seca, os cactos estão cheios de frutos. Comida existe, mas está dentro da mata."}],
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'palmatoria',
      numero: 6,
      nome: 'Palmatórias & Caatinga Arbustiva',
      foto: 'assets/fotos/20250508CL-335.jpg',      // FOTO REAL (Drive: 20250508CL-335)
      cenaProvisoria: 'caatinga',
      luz: { x: 40, y: 0 },
      mapa: { x: 24, y: 55 },                       // posição aproximada: conferir
      intro: 'Um emaranhado de raquetes espinhosas. Parece impenetrável, e é justamente isso que o torna um refúgio.',
      entrada: 'Quase rasguei a manga nas raquetes. Embaixo delas há um mundo escondido de bichos. E as raquetes também dão flor: comida para abelhas em plena seca.',
      pistas: [
        { id: 'raquetes', traco: "caules achatados como raquetes", parecidos: ["Mandacaru|colunas cilíndricas, não raquetes", "Macambira|folhas compridas e espinhosas de bromélia"],
           x: 24, y: 56, zoom: 2.4, esboco: 'palmatoria', categoria: 'Flora',
          nome: 'Cacto de raquetes', cientifico: 'Tacinga palmadora? (palmatória-de-espinho — confirmar)',
          dica: 'as raquetes verdes e achatadas',
          nota: 'O caule é achatado em raquetes que fazem a fotossíntese no lugar das folhas e guardam água por dentro. A palmatória-de-espinho só existe na Caatinga; já a palma forrageira, plantada para o gado, veio de fora.',
          curiosidade: 'Cada raquete que cai pode enraizar e virar uma planta nova: é um jeito de se multiplicar sem sementes.' },
        { id: 'tronco', traco: "caule cinza e retorcido, duro como madeira", parecidos: ["Galho seco caído|madeira solta no chão, sem raquetes", "Mourão de cerca|estaca cortada e enterrada"],
           x: 43, y: 50, zoom: 3, esboco: 'troncocacto', categoria: 'Flora',
          nome: 'Tronco lenhoso', cientifico: 'Base lignificada de cacto antigo',
          dica: 'o caule cinza e retorcido no meio',
          nota: 'Com os anos, a base do cacto endurece como madeira para sustentar o peso das raquetes. Esse aqui é velho.',
          curiosidade: 'Plantas antigas assim são raras fora de áreas protegidas: o pastoreio e o corte não as deixam envelhecer.' },
        { id: 'mandacarumeio', traco: "coluna espinhosa subindo no meio das raquetes", parecidos: ["Facheiro|moita de colunas finas e juntas", "Poste de madeira|estaca reta e lisa, sem espinhos"],
           x: 54, y: 38, zoom: 2.6, esboco: 'mandacaru', categoria: 'Flora',
          nome: 'Mandacaru entre as raquetes', cientifico: 'Cereus jamacaru',
          dica: 'a coluna que se destaca no centro',
          nota: 'A coluna cresce protegida pelo emaranhado espinhoso, que afasta animais que comeriam o cacto jovem.',
          curiosidade: 'Plantas que protegem as vizinhas no começo da vida são chamadas de "plantas-berçário".' },
        { id: 'espinhos', traco: "agulhas amarelas que brilham ao sol", parecidos: ["Pelos brancos|tufos macios como algodão", "Flores secas|pétalas murchas e marrons"],
           x: 90, y: 76, zoom: 4, esboco: 'espinhos', categoria: 'Flora',
          nome: 'Espinhos amarelos', cientifico: 'Folhas modificadas',
          dica: 'os espinhos que brilham ao sol',
          nota: 'Os espinhos são folhas transformadas. Quase não perdem água, fazem sombra sobre o caule e afastam quem quer comer o cacto.',
          curiosidade: 'Cada tufo de espinhos nasce de uma aréola, estrutura que só os cactos têm: é como uma "gema" de onde saem flores e ramos.' },
        { id: 'abrigo', traco: "vão escuro e fresco no chão, sob as raquetes", parecidos: ["Toca de tatu|buraco redondo cavado na terra", "Formigueiro|monte de terra com trilha de formigas"],
           x: 58, y: 70, zoom: 3, esboco: 'rastroave', categoria: 'Fauna',
          nome: 'Abrigo sob as raquetes', cientifico: 'Refúgio de fauna',
          dica: 'o vão escuro no chão entre as raquetes',
          nota: 'Ali embaixo é fresco e protegido. Aves, lagartos e roedores como o preá se escondem e fazem ninho onde predadores não alcançam.',
          curiosidade: 'Rastros na terra solta perto dessas moitas contam quem passou: pés de ave com três dedos para frente e um para trás.' },
        { id: 'floracao', traco: "raquetes pequenas, verde-claras, nas pontas das velhas", parecidos: ["Frutos maduros|bolinhas roxas ou vermelhas", "Raquetes doentes|raquetes manchadas e murchas"],
           x: 67, y: 56, zoom: 3, esboco: 'florpalmatoria', categoria: 'Flora',
          nome: 'Raquetes novas', cientifico: 'Brotação do cacto de raquetes',
          dica: 'as raquetes pequenas e verde-claras',
          nota: 'As raquetes mais claras e pequenas são brotos recentes. É na borda delas que nascem botões, flores amarelas e frutos; repare numa flor aberta lá embaixo, junto ao chão.',
          curiosidade: 'As flores dos cactos de raquetes são visitadas por abelhas e, quando vermelhas ou alaranjadas, também por beija-flores.' }
      ],
      // Também vivem neste trecho, mas não aparecem nas fotos do acervo: entram no diário só como esboço.
      extras: [
        { id: 'quipa', esboco: 'quipa', categoria: 'Flora', nome: 'Quipá', cientifico: 'Tacinga inamoena',
          nota: 'Pequeno cacto rasteiro de raquetes arredondadas. Floresce e frutifica na seca, e seus frutos alimentam aves e lagartos.' },
        { id: 'macambira', esboco: 'macambira', categoria: 'Flora', nome: 'Macambira', cientifico: 'Bromelia laciniosa',
          nota: 'Bromélia de folhas espinhosas que cresce entre pedras. Junta água entre as folhas e serve de alimento ao gado na seca.' },
        { id: 'galocampina', esboco: 'galocampina', categoria: 'Fauna', nome: 'Galo-de-campina', cientifico: 'Paroaria dominicana',
          nota: 'Pássaro de cabeça vermelha, comum em áreas abertas e moitas. Come sementes e pequenos insetos. Ainda é vítima da captura ilegal para gaiolas.' },
        { id: 'asabranca', esboco: 'asabranca', categoria: 'Fauna', nome: 'Asa-branca', cientifico: 'Patagioenas picazuro',
          nota: 'Pomba que dá nome à canção de Luiz Gonzaga. Come sementes e se desloca pela região em busca de chuva.' },
        { id: 'moco', esboco: 'moco', categoria: 'Fauna', nome: "Mocó", cientifico: "Kerodon rupestris",
          nota: "Roedor que só existe na Caatinga. Vive em fendas de lajedos e sobe em árvores para comer cascas e folhas. A caça o deixou vulnerável à extinção." },
        { id: 'casacadecouro', esboco: 'casacadecouro', categoria: 'Fauna', nome: "Casaca-de-couro", cientifico: "Pseudoseisura cristata",
          nota: "Ave de topete que constrói ninhos enormes de gravetos espinhosos, em galhos de arbustos. O casal canta em dueto, bem alto." }
      ],
      observacoes: { clima: 'Sol pleno, calor ao meio-dia', solo: 'Terra avermelhada sob as raquetes, com folhiço', croqui: 'Moita contínua de raquetes; mandacaru no centro' },
      diagnostico: {
        // Ligue cada papel à pista certa (as três são conferidas juntas)
        ligacoes: [
          { papel: "Se um bode tentasse comer o cacto, isto o faria desistir", pista: 'espinhos' },
          { papel: "Se não fosse o emaranhado em volta, um animal o teria comido ainda pequeno", pista: 'mandacarumeio' },
          { papel: "É para onde um preá correria para fugir do carcará", pista: 'abrigo' }
        ],
        explicacao: 'Espinhos e caules suculentos são soluções da evolução para viver com pouca água, e de quebra viram abrigo para a fauna.'
      },
      margem: "Rasguei muita camisa nessas raquetes. Mas é aqui que o galo-de-campina faz ninho.",
      suspeitas: [{"suspeito": "longe", "veredito": "pista", "texto": "As flores aparecem aqui, no meio da mata. No pasto aberto, perto da casa, não vi nenhuma."}],
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'meliponario',
      numero: 7,
      nome: 'Meliponário: a casa da Uruçu',
      foto: 'assets/fotos/20250508CL-210-2.jpg',    // FOTO REAL (Drive: 20250508CL-210-2)
      cenaProvisoria: 'agua',
      luz: { x: 70, y: 0 },
      mapa: { x: 60, y: 52 },                       // posição aproximada: conferir
      intro: 'De perto, na porta de uma caixa de abelhas. Observe com calma: as Uruçus não têm ferrão, mas têm regras.',
      entrada: 'Cheguei às caixas. As guardas me olharam da porta, e as campeiras voltaram com as pernas carregadas de pólen. A colônia só é forte quando tudo o que vi na trilha está em volta dela.',
      pistas: [
        { id: 'entrada', traco: "abertura estreita de barro, no centro", parecidos: ["Rachadura da madeira|fenda comprida, sem barro", "Furo de cupim|furinhos com pó de madeira"],
           x: 47, y: 34, zoom: 3, esboco: 'urucuguarda', categoria: 'Fauna',
          nome: 'A porta da colmeia', cientifico: 'Entrada de barro',
          dica: 'o buraco escuro no centro',
          nota: 'A entrada é estreita de propósito: passa uma abelha por vez, e fica fácil vigiar.',
          curiosidade: 'Cada espécie de abelha sem ferrão constrói a entrada de um jeito: o formato ajuda a reconhecer quem mora ali.' },
        { id: 'guardas', traco: "abelhas paradas na porta", parecidos: ["Abelhas-europeias|abelhas listradas de amarelo, com ferrão", "Moscas|insetos de duas asas e olhos enormes"],
           x: 49, y: 48, zoom: 3.4, esboco: 'urucuguarda', categoria: 'Fauna',
          nome: 'Abelhas-guarda', cientifico: 'Melipona scutellaris (Uruçu — confirmar)',
          dica: 'as abelhas paradas na entrada',
          nota: 'Operárias ficam na porta reconhecendo as companheiras pelo cheiro. Sem ferrão, defendem a colônia mordendo e bloqueando a passagem.',
          curiosidade: 'A Uruçu-nordestina vive sobretudo na Mata Atlântica, do Rio Grande do Norte à Bahia, mas também ocorre no interior de Pernambuco, Alagoas e Bahia. É ela que dá nome à fazenda.' },
        { id: 'campeira', traco: "abelha chegando de asas abertas", parecidos: ["Vespa|cintura fina e corpo liso, sem pólen nas pernas", "Formiga alada|antenas dobradas e cintura fina"],
           x: 63, y: 59, zoom: 3.4, esboco: 'urucupolen', categoria: 'Fauna',
          nome: 'Campeira chegando', cientifico: 'Operária coletora',
          dica: 'a abelha pousando com as asas abertas',
          nota: 'As campeiras voltam com néctar no papo e pólen nas pernas traseiras (corbículas). No caminho, polinizam as flores da mata.',
          curiosidade: 'Uma colônia saudável depende de flores o ano todo: por isso o meliponário precisa de mata nativa por perto.' },
        { id: 'geopropolis', traco: "massa escura de barro e resina em volta da porta", parecidos: ["Cera de abelha|massa clara e lisa, sem barro", "Terra de cupim|barro seco, sem brilho de resina"],
           amostra: 'Lasca de geoprópolis', x: 36, y: 54, zoom: 3.4, esboco: 'ninho', categoria: 'Fauna',
          nome: 'Geoprópolis', cientifico: 'Resina vegetal + barro',
          dica: 'a massa escura em volta da entrada',
          nota: 'As abelhas misturam resina das plantas com barro para vedar frestas e moldar a entrada.',
          curiosidade: 'A resina vem de árvores da mata: sem elas, a colônia não tem como se proteger.' },
        { id: 'disco', traco: "disco de metal em volta da porta", parecidos: ["Comedouro|recipiente raso com xarope", "Tampa de lata|metal solto, sem furo no meio"],
           x: 65, y: 40, zoom: 2.6, esboco: 'entradacaixa', categoria: 'Restauração',
          nome: 'Chapa da entrada', cientifico: 'Manejo do meliponicultor',
          dica: 'o disco de metal em volta da porta',
          nota: 'O criador instala uma chapa em volta da entrada para proteger a madeira da caixa no ponto mais movimentado.',
          curiosidade: 'Pequenos cuidados de manejo fazem a caixa durar anos e evitam ter que mexer na colônia.' },
        { id: 'caixa', traco: "madeira lisa da caixa, montada em módulos", parecidos: ["Tronco oco natural|árvore com o ninho dentro", "Colmeia Langstroth|caixa alta com quadros de cera, para abelha-europeia"],
           x: 14, y: 58, zoom: 2.4, esboco: 'caixaracional', categoria: 'Restauração',
          nome: 'Caixa racional', cientifico: 'Meliponicultura',
          dica: 'a madeira da caixa à esquerda',
          nota: 'Por dentro: discos de cria empilhados no centro e potes de cera com mel e pólen ao redor. A caixa em módulos permite colher e dividir colônias sem destruí-las.',
          curiosidade: 'Antes, o mel era tirado derrubando a árvore do ninho. A caixa racional acabou com essa necessidade.' }
      ],
      // Também vivem neste trecho, mas não aparecem nas fotos do acervo: entram no diário só como esboço.
      extras: [
        { id: 'jandaira', esboco: 'jandaira', categoria: 'Fauna', nome: 'Jandaíra', cientifico: 'Melipona subnitida',
          nota: 'Abelha sem ferrão típica da Caatinga e muito resistente à seca. Seu mel é tradicional no sertão.' },
        { id: 'mandacaia', esboco: 'mandacaia', categoria: 'Fauna', nome: 'Mandaçaia', cientifico: 'Melipona mandacaia',
          nota: 'Abelha sem ferrão nativa do Nordeste. Como a Uruçu, poliniza plantas nativas e precisa de árvores com oco para viver.' },
        { id: 'maracuja', esboco: 'maracuja', categoria: 'Flora', nome: "Maracujá-do-mato", cientifico: "Passiflora cincinnata",
          nota: "Trepadeira nativa de flor roxa e franjada, visitada por mamangavas e outras abelhas grandes. O fruto verde é comido por aves e pelo povo do sertão." }
      ],
      observacoes: { clima: 'Sombra fresca, abelhas ativas na entrada', solo: '— (observação na caixa)', croqui: 'Caixa de madeira com disco de metal; entrada no centro' },
      diagnostico: {
        // Ligue cada papel à pista certa (as três são conferidas juntas)
        ligacoes: [
          { papel: "Se ela voltasse com as pernas vazias, seria sinal de que faltam flores perto", pista: 'campeira' },
          { papel: "Sem árvores da mata em volta, as abelhas não teriam como fazer isto", pista: 'geopropolis' },
          { papel: "Com ela, ninguém precisa derrubar uma árvore para colher mel", pista: 'caixa' }
        ],
        explicacao: 'As abelhas precisam da mata, e a mata precisa das abelhas. Quem cria Uruçu vira guardião das duas.'
      },
      margem: "A caixa 3 eu mudei de lugar em junho, para ficar mais perto de casa. Será que foi isso?",
      suspeitas: [{"suspeito": "veneno", "veredito": "descartado", "texto": "As caixas 1 e 2, a poucos metros, estão fortes: veneno da roça atingiria todas."}, {"suspeito": "longe", "veredito": "confirmado", "texto": "A caixa 3 está na ponta virada para o pasto, longe da mata. As campeiras dela voltam com as pernas quase vazias."}],
    }
  ]
};

/* =====================================================================
   GUIA DE CAMPO — página dupla antes do Laudo (glossário + quadro)
   ===================================================================== */
/* =====================================================================
   MISTÉRIO CENTRAL (história fictícia, criada para o jogo)
   ===================================================================== */
const MISTERIO = {
  titulo: 'Por que a caixa 3 está fraca?',
  carta: [
    'A quem encontrar este diário,',
    'a caixa 3 do meliponário está ficando leve. As campeiras voltam com pouco pólen e o mel quase acabou, enquanto as outras caixas seguem fortes. Abelha não enfraquece à toa.',
    'Tenho minhas suspeitas: fogo, sede, veneno, gente mexendo nas caixas… Já não tenho pernas para a trilha inteira. Vá no meu lugar, examine cada trecho e risque o que não for.',
    'Deixei estas páginas em branco esperando por você.'
  ],
  assinatura: '— Mikael, velho meleiro da Fazenda Uruçu',
  aviso: 'Personagem e história fictícios, criados para o jogo.',
  // quadro de suspeitos: cada trecho diagnosticado confirma ou descarta um deles
  suspeitos: [
    { id: 'invasor', nome: 'Alguém mexendo nas caixas' },
    { id: 'fogo', nome: 'Fogo na mata' },
    { id: 'sede', nome: 'Falta de água' },
    { id: 'seca', nome: 'A seca acabou com as flores' },
    { id: 'veneno', nome: 'Veneno da roça vizinha' },
    { id: 'longe', nome: 'A caixa ficou longe das flores' }
  ],
  culpado: 'longe',
  // provas: cada afirmação precisa de uma pista (aceita qualquer uma da lista)
  provas: [
    { afirmacao: 'Na seca ainda há comida, mas ela está dentro da mata.', aceita: ['frutoscacto', 'floracao'] },
    { afirmacao: 'A caixa fraca recebe pouco pólen.', aceita: ['campeira'] },
    { afirmacao: 'Dá para levar flores até perto da caixa 3.', aceita: ['leguminosas', 'recipientes', 'canteiros'] }
  ],
  acoes: [
    { id: 'plantar', txt: 'Voltar a caixa 3 para a borda da mata e plantar mudas nativas floríferas em volta dela.', certa: true },
    { id: 'trocar', txt: 'Trocar as Uruçus por abelhas-europeias, que voam mais longe.' },
    { id: 'acucar', txt: 'Dar xarope de açúcar para sempre, sem mexer no entorno.' },
    { id: 'fechar', txt: 'Fechar a entrada da caixa até a chuva voltar.' }
  ],
  resolucao: 'Levei o laudo ao Seu Mikael. Ele riu de si mesmo: tinha mudado a caixa 3 para perto de casa, longe da mata. Voltamos com ela para a borda, onde a mata começa, e plantamos ipê, angico e jurema do viveiro em volta. Semanas depois, a caixa voltou a pesar: as campeiras chegam carregadas de pólen.',
  bilhete: 'Obrigado, detetive. Agora o diário é seu: continue anotando o que a Caatinga ensina. — M.'
};

const GUIA_CAMPO = {
  glossario: [
    { termo: 'Caducifólia', esboco: 'galhos', def: 'Planta que perde as folhas na estação seca para economizar água e volta a enfolhar com a chuva.' },
    { termo: 'Xilopódio', esboco: 'umbuzeiro', def: 'Órgão subterrâneo que armazena água e reservas, como as "batatas" do umbuzeiro.' },
    { termo: 'Serapilheira', esboco: 'serapilheira', def: 'Camada de folhas, galhos e restos caídos sobre o solo; protege a terra e vira adubo.' },
    { termo: 'APP', esboco: 'nascente', def: 'Área de Preservação Permanente: margens de rios, entorno de nascentes e outras áreas frágeis protegidas pelo Código Florestal.' },
    { termo: 'Reserva Legal', esboco: 'placa', def: 'Parte do imóvel rural que deve manter vegetação nativa; na Caatinga, no mínimo 20% da área.' },
    { termo: 'Meliponicultura', esboco: 'abelha', def: 'Criação racional de abelhas nativas sem ferrão, como a Uruçu, para mel, renda e polinização.' }
  ],
  // papel de cada ser vivo na rede da Caatinga
  quadro: [
    { ser: 'Uruçu', cient: 'Melipona scutellaris', papel: 'Polinizadora', como: 'Visita flores de muitas plantas nativas e faz polinização por vibração. Precisa de mata com flores a poucas centenas de metros da caixa.' },
    { ser: 'Craibeira', cient: 'Tabebuia aurea', papel: 'Oferece flores', como: 'Flores amarelas visitadas sobretudo por abelhas grandes; segura a margem dos rios.' },
    { ser: 'Mandacaru', cient: 'Cereus jamacaru', papel: 'Oferece flores e frutos', como: 'Flor noturna polinizada por mariposas e morcegos; frutos comidos por aves, que espalham as sementes.' },
    { ser: 'Tatu-peba', cient: 'Euphractus sexcinctus', papel: 'Revolve o solo', como: 'Cava tocas e areja a terra; onívoro, come insetos e frutos e pode espalhar sementes.' },
    { ser: 'Preá', cient: 'Galea spixii', papel: 'Presa-chave', como: 'Come folhas e sementes; alimenta gaviões, raposas e cobras.' },
    { ser: 'Carcará', cient: 'Caracara plancus', papel: 'Predador e limpador', como: 'Caça pequenos animais e come carniça; controla populações. Não é dispersor de sementes.' }
  ],
  // selos de especialidade do laudo
  selos: [
    { id: 'fiscal', nome: 'Fiscal do Código Florestal', categorias: ['Legislação'] },
    { id: 'abelhas', nome: 'Guardião das Abelhas Nativas', categorias: ['Fauna'] },
    { id: 'botanico', nome: 'Botânico do Semiárido', categorias: ['Flora', 'Restauração'] }
  ]
};
