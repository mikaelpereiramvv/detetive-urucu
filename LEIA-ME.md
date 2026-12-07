# Detetive da Biodiversidade — Diário de Campo da Fazenda Uruçu

Protótipo em HTML/CSS/JS puro, sem dependências nem build.

## Como rodar
Abra `index.html` no navegador. Se as fotos não aparecerem por bloqueio do navegador, rode um servidor local na pasta:
```
python -m http.server 8000      →  http://localhost:8000
```

## Onde colocar as fotos
```
index.html
assets/
  fotos/    20250508CL-366.jpg, ...   (fotos terrestres CL-*)
  drone/    DJI_0151.jpg              (minimapa aéreo)
  texturas/ couro.jpg, papel.jpg, mesa.jpg   (opcional, ver PROMPTS_GEMINI.md)
  esbocos/  mandacaru.png, ...               (opcional)
```
Copie as fotos do Drive para essas pastas (o jogo só lê os arquivos, nunca altera).
Enquanto um arquivo não existir, o jogo pinta uma **cena provisória** com as pistas nas mesmas coordenadas e mostra o aviso "Cena provisória".

## O que editar
Tudo fica em `js/config.js` → `TRILHA_CONFIG`:
- `estacoes[].foto`: caminho da foto de cada trecho (Estação 1 já aponta para CL-366; troque as outras três pelos arquivos reais).
- `estacoes[].pistas[]`: `x` e `y` em % da foto, `zoom` do recorte da polaroid, nome, nome científico, nota e dica.
- `estacoes[].diagnostico`: pergunta, opções e `correta` (índice a partir de 0).
- `estacoes[].mapa`: posição do pino no minimapa do drone (%).
- `estacoes[].luz`: de onde vêm os raios de sol (%).
- `drone.imagem` e `texturas`.

**Calibrar hotspots:** botão de ajustes (ícone de engrenagem) → *Calibrar coordenadas* → clique na foto; o x/y aparece e é copiado.

## Arquivos
| Arquivo | Papel |
|---|---|
| `js/config.js` | conteúdo e caminhos (único arquivo que você precisa editar) |
| `js/estado.js` | progresso salvo no navegador |
| `js/som.js` | sons sintetizados (papel, lápis, carimbo, obturador) via Web Audio |
| `js/esbocos.js` | esboços em grafite/nanquim (SVG) e troca por PNG |
| `js/pintor.js` | cenas provisórias pintadas (só sem as fotos) |
| `js/cena.js` | foto em tela cheia, paralaxe, raios de sol, poeira, hotspots, minimapa |
| `js/diario.js` | diário 3D: virada de página, sombras, orelhas arrastáveis, abas, diagnóstico, carimbo, laudo |
| `js/main.js` | HUD, navegação, teclado, modo apresentação |

## Controles
- Clique nos brilhos da foto para coletar pistas · arraste a foto no celular
- `J` abre/fecha o diário · `←` `→` trocam de trecho (ou viram a página com o diário aberto) · `Esc` fecha
- No diário: clique na capa, arraste os cantos dobrados, use as abas ou as setas
- Ajustes → *Modo apresentação* preenche todas as pistas e carimbos; *Reiniciar diário* zera o progresso

## Investigação (versão 3)
- **Mistério central:** carta de abertura "Por que as Uruçus estão fracas?" (`MISTERIO` em `js/config.js`). História e personagem fictícios.
- **Identificação na lupa:** antes de registrar, o jogador escolhe entre 3 nomes; os 2 errados vêm automaticamente da mesma categoria.
- **Entradas de diário:** campo `entrada` em cada estação (aparece depois que o jogador visita o trecho).
- **Diagnóstico:** `diagnostico.ligacoes` com 3 papéis → pista certa; conferidos juntos.
- **Fio do mistério:** campo `misterio` de cada estação, revelado com o carimbo.
- **Conclusão com lacunas:** `MISTERIO.conclusao` usa `{chave}`; cada chave é liberada pela estação indicada em `MISTERIO.palavras`.

## PWA no GitHub Pages

O jogo pode ser instalado pelo menu do navegador. No iPhone, abra a página no Safari, toque em Compartilhar e em Adicionar à Tela de Início. A primeira visita com internet baixa as fotos, fontes e ilustrações para as próximas visitas offline. O progresso fica salvo no navegador ou aplicativo em uso.

Depois de editar arquivos do jogo, rode `python3 scripts/gerar_offline.py` e inclua o inventário atualizado no commit.
