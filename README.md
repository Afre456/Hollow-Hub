# Hollow Hub

Guia interativo: Hollow Knight — Jornada até a Radiância.

Guia interativo e checklist de progressão de Hollow Knight (React + TypeScript + Vite + Tailwind + Lucide). Sem login nem servidor.

## Executar
```
npm install
npm run dev      # desenvolvimento
npm test         # testes de integridade dos dados
npm run build    # build de produção (dist/)
```


## Funcionalidades
- **Rota principal:** 17 capítulos (13 do jogo base + 4 de conteúdo extra gratuito: Hidden Dreams, Grimm Troupe, Lifeblood e Godmaster) com objetivos marcáveis, filtros (todos, concluídos, pendentes, opcionais, obrigatórios, extras), progresso geral, por capítulo e por região, e botão "Continuar a rota".
- **Rumo ao 112%:** tabela de completude da wiki (100% do jogo base + 12% de conteúdo extra); o que você já marcou nas outras abas conta automaticamente, com "Próximos passos sugeridos" na ordem da rota.
- **Jogo (PC):** só na versão Windows. Lê (somente leitura) os saves do Hollow Knight, marca no guia o que o jogo já registra e traz um explorador do que foi pego e de onde; veja "Conexão com o jogo" e "Explorador do save".
- **Colecionáveis:** 16 fragmentos de máscara, 9 de receptáculo, 6 Minérios Pálidos, 8 entalhes extras, larvas (0–46) e metas de essência da Vidente. Itens repetidos entre listas contam uma vez só.
- **Amuletos:** 45 amuletos e simulador de entalhes (recusa combinações inválidas) com 6 combinações sugeridas.
- **Ferrão:** Artes do Ferrão e melhorias. **Habilidades:** movimento, Ferrão dos Sonhos e feitiços, cada uma com quando obter (capítulo) e, nos feitiços, como obter. **Chefes:** rota, opcionais (agora com Gruz Mother e The Collector), Guerreiros dos Sonhos, chefes de sonho e extras.
- **Mapas:** tela inicial do app; o mapa interativo do Scripter's War carrega sozinho (se o site permitir), com tela cheia, link para nova aba e progresso por região.
- **Menu lateral:** oculto; abre pelo botão no topo ou deslizando da borda esquerda da tela (e fecha deslizando para a esquerda). Progresso, exportar, importar e reiniciar ficam no menu.
- **Imagens:** 136 imagens vão dentro do app (`public/img`), então funcionam offline. Toque para ampliar; quando existe variação (arquivo `NNNv`), aparece o selo 1/2 e dá para alternar com as setas. Sem imagem local, o app tenta a wiki oficial e, por último, mostra o ícone com link.
- **Executáveis:** o GitHub gera o `.exe` (Windows, Electron) e o `.apk` (Android nativo com WebView) automaticamente, juntos no mesmo release; veja "Gerar os executáveis".
- **Salvamento:** automático em localStorage (`hk-guide-v1`), com exportar/importar JSON e reinício com confirmação. A estrutura (`useProgress`) está isolada para permitir sincronização futura.

## Estrutura
`src/data` (conteúdo, separado do visual) · `src/components` (Checklist, ImageViewer, WikiLink, CharmBuilder, etc.) · `src/hooks` · testes em `src/data/data.test.ts`.

## Verificação dos dados
Fonte principal: https://hollowknight.wiki/ (Mask_Shard_(Hollow_Knight), Vessel_Fragment, Sly, Dream_Nail, Charms, Charm_Notches, Pale_Ore, Nosk, Shade_Cloak, Nail_Arts, Bosses, Dream_Boss e as páginas de cada região e item).
Quando a wiki não bastava, os dados foram conferidos em outras fontes: fextralife, nintendolife, segmentnext, gamerant, gamerwalkthroughs, pockettactics, thegamer, vandal.elespanol, cbr, indiegameculture, pindrop e guias da Steam.
Fontes tratadas como pouco confiáveis (contradizem a wiki): rogueranker.com e vandal.elespanol.com em alguns itens.
- Preços: da wiki quando visíveis; senão, consenso de guias.
- Nenhum colecionável é obrigatório para enfrentar a Radiância. Obrigatório, recomendado, opcional e conteúdo extra (Hidden Dreams, Grimm Troupe) estão indicados em cada item.
- Itens com "Nenhum requisito listado/confirmado" não têm requisito descrito na wiki.
- Imagens: arquivos da CDN da wiki (hash do caminho validado em amostras conhecidas); mapas e imagens são da wiki, não desenhados por este projeto.

## Testes manuais sugeridos (celular e computador)
1. Marcar/desmarcar objetivos e conferir os percentuais (geral, capítulo, região).
2. Fechar e reabrir o navegador: o progresso deve continuar.
3. Exportar JSON, reiniciar, importar o arquivo e conferir a restauração (inclui larvas).
4. Abrir alguns links da wiki e tocar em imagens para ampliar.
5. Amuletos: marcar "Possuo", equipar até o limite de entalhes e tentar exceder.
6. Mapas: abre como tela inicial (em branco = o site não permite incorporação; use "Abrir em nova aba").
7. Menu: abrir pelo botão e deslizando da borda esquerda; fechar deslizando para a esquerda ou tocando fora.

## Gerar os executáveis (somente pelo GitHub)
Nada precisa ser instalado nem rodado no seu computador.

1. Crie um repositório no GitHub e envie o projeto para a raiz (confira que a pasta `.github/workflows` subiu).
2. Na aba **Actions**, o fluxo **Gerar EXE e APK (mesmo release)** roda sozinho a cada envio para `main` (ou use "Run workflow").
3. Ao terminar, baixe tudo em **Releases**, no mesmo release (tag `vX.Y.Z-N`): `HollowHub-Setup-X.Y.Z.exe`, `HollowHub-Portable-X.Y.Z.exe` e `HollowHub-X.Y.Z.apk`.

- **Windows:** o `.exe` não é assinado, então o SmartScreen pode avisar ("Mais informações" → "Executar assim mesmo").
- **Android:** gerado pelo `projeto.sh` (projeto Kotlin + WebView criado na hora a partir do app compilado) e assinado com a chave embutida `hollowhub.p12`, então atualizações instalam por cima.

O progresso fica salvo em cada aparelho; use Exportar/Importar JSON para levar de um para outro.

## Atualizar pelo celular (um arquivo só)
Envie o zip de atualização para a **raiz** do repositório (Add file → Upload files) com qualquer nome que contenha `atualizacao`. O fluxo extrai o zip por cima do projeto, apaga o zip, faz o commit e gera o release com o `.exe` e o `.apk`. Arquivos dentro de `.github/` não são aplicados por esse método (o GitHub não permite); se uma atualização mudar o fluxo, edite `release.yml` direto no site.

## Último banco (v1.12)
Mostra onde o personagem salvou pela última vez, com o ícone do Cavaleiro roxo (`public/img/ultimo-banco.webp`).
- **Origem:** o save guarda `respawnScene` (sala) e `respawnMarkerName` (banco). `src/data/benches.ts` liga isso ao nome do banco (lista do mod Benchwarp, de homothetyhk, LGPL).
- **Onde aparece:** na aba **Jogo (PC)**, um cartão "Último banco" com o botão "Ver no mapa"; na aba **Mapa**, um marcador pulsante sobre o ícone do banco, que acompanha as duas imagens de fundo (capturas e esboço), e o botão "Ir ao último banco". Funciona também no celular vinculado.
- **Cobertura:** 29 dos 49 bancos têm marcador no mapa (confiança A = âncora forte, como estações de Stag e NPCs, ou o próprio mapa informa a sala; B = ícone único e bem próximo). Os outros mostram só o nome do lugar e a mensagem "posição no mapa ainda não identificada", em vez de arriscar o banco errado.
- **Como completar um banco:** descubra o `uid` do ícone no mapa (categoria `bench` em `public/map/hkMap.js`) e acrescente `uid`, `pos`, `pos2` ao banco em `benches.ts`. O teste `lastBench.test.ts` confere se cada posição bate com o mapa.

## Aba Jogo (PC): grade de categorias (v1.11)
O relatório do save aparece como uma grade de cartões (5 por linha no PC, 3 no celular), um por categoria: larvas, fragmentos de máscara e de receptáculo, entalhes, minério, diários, selos, ídolos, ovos arcanos e rançosos, mapas, marcadores, amuletos, habilidades e passagens. O quadrado preto é a imagem; ao tocar num cartão aparece o botão **Mais detalhes**, que abre a lista completa por região (busca e "só o que falta"). Cartões 100% completos ganham borda dourada e um selo.
- **Imagens próprias:** as 15 categorias já têm imagem em `src/assets/jogo/` (WebP, até 320 px). Para trocar uma, coloque `src/assets/jogo/<id>.webp` (ou `.png`/`.jpg`) com o id da categoria: `grub`, `mask`, `vessel`, `notch`, `ore`, `journal`, `seal`, `idol`, `egg`, `rancid`, `maps`, `pins`, `charms`, `abilities`, `keys`. É detectado sozinho, sem editar código. Sem arquivo, usa uma imagem que o app já tem ou um ícone.
- **Código:** `src/components/SaveSections.tsx` (grade e folha de detalhes) e `SaveSync.tsx` (conexão com o save).

## Vinculação PC ↔ celular (v1.10)
Para ver no celular as informações do save que está no PC (relatório de itens e mapa marcado), o celular se vincula ao PC pela rede local (mesmo Wi-Fi). Não usa internet nem servidor de terceiros.
- **No PC:** aba **Jogo (PC)** → **Vincular celular** → ligue o interruptor. Aparecem um **QR** e uma **chave numérica de 19 dígitos** (endereço do PC + código de 6 dígitos), válidos por 10 minutos ou até vincular um aparelho. Se o Windows perguntar sobre o Firewall, permita em redes privadas. Se o PC tiver mais de uma rede, escolha a do Wi-Fi na lista.
- **No celular:** aba **Jogo (PC)** → **Ler QR do PC** (pede a câmera só para isso) ou digite a chave → **Vincular**. Depois, "Sincronizar agora" e "Monitorar automaticamente" funcionam como no PC (consulta a cada 12 s), e a aba **Mapa** passa a marcar o que você pegou usando o save do PC.
- **Segurança:** o servidor só roda enquanto estiver ligado e o app aberto no PC; só aceita endereços da rede local; o código erra no máximo 5 vezes; cada celular recebe uma chave própria (o PC guarda só o hash) que pode ser revogada em "Celulares vinculados" ou pelo próprio celular ("Desvincular"). A conexão é HTTP simples na rede doméstica: o conteúdo é só o seu progresso de jogo, mas não use em Wi-Fi público.
- **Limites:** os dois aparelhos precisam estar na mesma rede (Wi-Fi de visitantes ou "isolamento de clientes" bloqueiam); o PC precisa estar ligado com o Hollow Hub aberto. O celular só lê, nunca altera o save.
- **Arquivos:** `electron/link.cjs` (servidor do PC), `src/services/link.ts` e `linkKey.ts` (celular, chave e QR), `src/components/PairHost.tsx`, `PhoneLink.tsx`, `QrScanner.tsx` e `GameLink.tsx`. No Android, o `projeto.sh` libera a câmera (só para o próprio app), o acesso HTTP à rede local e o tráfego misto no WebView.

## Atualizações grandes em partes (celular)
O navegador do GitHub aceita no máximo 25 MB por arquivo, então atualizações grandes vêm em vários zips (`atualizacao-...-N-de-M.zip`, cada um com um `.parte.json`). Envie todos para a raiz do repositório, juntos ou aos poucos, em qualquer ordem.
- A cada parte aplicada aparece em **Releases** um pré-lançamento (**pré-map1**, **pré-map2**...) com as partes recebidas e as que faltam. Nessa fase **não** se gera `.exe` nem `.apk`.
- Quando a última parte chega, os pré-lançamentos são apagados e o fluxo volta ao normal: gera o `.exe` e o `.apk` num único release.
- O andamento fica em `.partes/` (apagado ao concluir). Para isso funcionar, o `.github/workflows/release.yml` precisa ser a versão que reconhece partes.

## Mapa interativo offline (v1.9)
A aba **Mapa** roda o mapa interativo dentro do app, a partir de arquivos locais em `public/map` (sem depender do site e sem enviar nada para a internet). Nada é carregado de fora a menos que falte um pedaço da imagem do mapa.
- **Ligado ao save (PC):** o app lê o seu save sozinho e marca no mapa cada item no lugar onde fica (larvas, máscaras, receptáculos, entalhes, amuletos, poderes, chefes, mapas, bancos, atalhos, caixas de geo...). O mapa atualiza quando o jogo salva ("Monitorar" na aba Jogo (PC)) ou pelo botão "Atualizar do save".
- **Imagens do mapa:** `public/map/tiles` traz 1009 pedaços (os níveis de zoom mais usados); os demais vêm da internet na primeira vez e ficam guardados no PC. Em Mapa → "Mapa offline" dá para baixar o essencial (~270) ou o completo (~3000, pode passar de 200 MB).
- **No celular (APK):** o jogo não deixa o app ler o save; use o botão de disquete do próprio mapa e escolha o `user1.dat`.
- **Arquivos:** `electron/tiles.cjs` (download e cache dos pedaços), `electron/map-tiles.json` (lista de todos os pedaços), `public/map/index.html` (ponte do Hollow Hub: entrega o save ao mapa e usa os pedaços locais).
- **Origem e uso:** mapa e ícones do Scripter's War (RainingChain), imagem de Nook. Uso pessoal: mantenha o repositório privado e não distribua os executáveis.

## Conexão com o jogo (versão PC)
Na versão Windows aparece a aba **Jogo (PC)**. O app lê, sem nunca alterar, os saves `user1–4.dat` (e `user#.modded.json`, de saves com a Modding API) em `%USERPROFILE%\AppData\LocalLow\Team Cherry\Hollow Knight\` (dá para escolher outra pasta) e detecta sozinho a pasta de instalação (Steam ou GOG, ou escolha manual), mostrando se há Modding API e quais mods. Itens só são marcados no guia, nunca desmarcados. "Monitorar automaticamente" atualiza sempre que o jogo salva (por exemplo, ao sentar num banco).
- **Relatório por seção:** larvas (46 locais), fragmentos de máscara e de receptáculo, entalhes, minério, diários, selos, ídolos, ovos arcanos e rançosos, mapas, marcadores, 40 amuletos, habilidades e poderes, e passagens e chaves. Cada item mostra a sala e a região; o filtro "só o que falta" lista o que ainda não foi pego.
- **Marcação automática:** os itens `mask-*`, `vessel-*`, `notch-*` e `ore-*` do guia são marcados conforme o save.
- Os locais vêm da base do ItemChanger; os nomes de alguns campos do save foram conferidos com código de mods, mas nem todos, e não houve teste com um save real. Se algo não marcar, use "Diagnóstico (JSON)" e envie o arquivo. As larvas da Torre do Amor e do Collector são registradas pelo jogo com um erro conhecido; vale o total do jogo.
- No Android e na web a aba não aparece. O código fica em `electron/save.cjs` (leitura), `src/services/saveReport.ts` e `src/data/hkLocations.ts` (relatório), `src/services/saveMap.ts` (campos do save → itens do guia) e `src/components/SaveSync.tsx`.

## Explorador do save (PC)
Na aba "Jogo (PC)": lista, por região e sala, os registros de larvas, fragmentos de máscara e de receptáculo, entalhes e minério encontrados no save (os demais objetos ficam em "Outros itens", com busca), e permite abrir qualquer arquivo (`user#.dat`, `.bak` ou `.json`) pelo botão "Abrir outro arquivo…". Os fragmentos comprados com o Sly e os entalhes da Salubra passam a marcar os itens correspondentes em Colecionáveis. Os nomes de objetos do save foram escritos a partir do formato conhecido do jogo e não foram testados com um save real; use "Diagnóstico (JSON)" se algo não aparecer.

## Navegação (v2)
- **Abas (PC e celular):** botão ☰ ou deslizar da borda esquerda. É uma lista "de tambor": role (roda do mouse ou dedo) e a opção do centro fica grande e clara, as outras escurecem e encolhem conforme se afastam; a tela troca após uma breve pausa.
- **Roda radial (PC):** tecla **Tab** (ou o botão de disco) abre a roda; passe o mouse, use setas/scroll, números 1–9, clique ou Enter. Esc ou Tab fecha.
- **Roda rotativa (celular):** o botão de disco abre um semicírculo na base; arraste para os lados e a roda gira trazendo a opção para o topo, com vibração leve.
- As animações respeitam a opção "reduzir movimento" do sistema.

## Visual, som e efeitos (v1.7)
- **Identidade:** o ícone e a capa vêm da arte do app (`build/icon.png` para Windows, `public/icon.png` para o navegador e o topo, `build/android-icons/` para o Android, `public/img/capa.webp` no menu). O `projeto.sh` copia os ícones PNG do Android.
- **Cores e fonte:** paleta noturna azul-índigo com dourado nos ornamentos (`tailwind.config.js`) e a fonte Cinzel embutida no app (`@fontsource/cinzel`), então funciona offline.
- **Efeitos visuais:** luzes à deriva no fundo (`Ambient.tsx`), brilho dourado nos itens concluídos, faíscas ao marcar, barra de progresso com brilho e transição suave entre telas.
- **Som:** efeitos sintetizados no próprio app (`services/sfx.ts`, sem arquivos de áudio) para marcar/desmarcar, trocar de tela, abrir/fechar menus e marcos de progresso (25, 50, 75 e 100% e capítulo concluído).
- **Configurações:** no menu lateral, liga/desliga som, volume e efeitos visuais; o botão de alto-falante no topo silencia rapidamente. As preferências ficam salvas no aparelho e os efeitos já começam desligados se o sistema pedir "reduzir movimento".

## Ícones das abas
Cada aba tem seu ícone em `public/img/nav/<id>.webp` (mapas, rota, completude, colecionaveis, amuletos, ferrao, chefes, habilidades), usado na lista, nas rodas e no topo. Para trocar um ícone, substitua o arquivo com o mesmo nome (PNG com fundo transparente convertido para WebP, ~160 px). A aba "Jogo (PC)" mantém o ícone de controle.

## Imagens do app
- Arquivos: `public/img/NNN.webp` (principal) e `NNNv.webp` (variação opcional), até 512 px.
- A ligação número → item está em `src/data/imageMap.ts`; a lista com nome, origem na wiki e onde cada imagem é usada está em `docs/lista-imagens.csv`.
- Para trocar uma imagem, substitua o arquivo com o mesmo número. Para criar uma variação, adicione `NNNv.webp` e inclua o número em `VARIANTS`.
- O teste `images.test.ts` confere se todo número do mapa tem arquivo.

## Versão 1.12.0
Último banco em que o personagem salvou: cartão na aba Jogo (PC) e marcador com o seu ícone no mapa (29 dos 49 bancos posicionados no mapa).

## Versão 1.11.1
Imagens próprias nas 15 categorias da aba Jogo (PC).

## Versão 1.11.0
Aba Jogo (PC) redesenhada: grade de categorias com imagem e progresso, botão "Mais detalhes" ao tocar e folha de detalhes por região; cartão de conexão mais simples (Sincronizar, Monitorar e opções avançadas recolhidas).

## Versão 1.10.0
Vinculação PC ↔ celular por QR ou chave numérica (rede local): o celular lê o save do PC, mostra o relatório de itens e marca o mapa. Aba "Jogo (PC)" agora existe também no celular.

## Versão 1.9.0
Mapa interativo offline dentro do app, ligado ao save (marca no mapa o que você pegou), com 1009 pedaços de imagem embutidos, download opcional do restante e cache no PC.

## Versão 1.8.0
Vínculo completo com o save e a pasta do jogo: relatório por seção com sala e região de cada item, filtro "só o que falta", detecção da instalação (Steam/GOG), Modding API e mods, e leitura de saves `user#.modded.json`.

## Versão 1.7.0
Novo visual (ícone e capa do app, paleta, fonte Cinzel embutida, efeitos de luz e brilho), efeitos sonoros com volume e botão de mudo, e correção do selo 1/2 das variações de imagem, que aparecia no pé do cartão.

## Versão 1.6.2
Ícones próprios nas 8 abas (Mapa, Rota principal, Rumo ao 112%, Colecionáveis, Amuletos, Ferrão, Chefes e Habilidades), em todas as formas de navegação.

## Versão 1.6.1
Corrige o erro ao abrir o app no Windows ("Attempted to register a second handler for 'saves:choose'"): havia trechos duplicados no `electron/main.cjs`. O teste `check-main.cjs` agora carrega o `main.cjs` com um Electron de mentira e falha se algo quebrar ao iniciar.

## Versão 1.6.0
Navegação nova (lista de tambor, roda radial no PC e roda rotativa no celular), explorador do save por região e sala, abrir outro arquivo de save e marcação dos fragmentos do Sly e entalhes da Salubra.

## Versão 1.5.0
Aba "Jogo (PC)" (leitura do save do jogo, só no Windows), "Próximos passos sugeridos" na aba Rumo ao 112% e entalhes de amuleto calculados a partir do save.

## Versão 1.4.0
Imagens próprias dentro do app (136 + 14 variações, funcionam offline e eliminam as falhas de carregamento da wiki) e visualizador com setas para as variações.

## Versão 1.3.0
Aba "Rumo ao 112%", capítulos 14–17 (conteúdo extra gratuito), filtro "extras", Gruz Mother, The Collector e Troupe Master Grimm entre os chefes, e o texto de "Região" dos objetivos vira link para a página do lugar na wiki.

## Versão 1.2.0
Um único fluxo gera o `.exe` e o `.apk` no mesmo release, e a atualização pode ser aplicada enviando um zip pelo celular.
Imagens automáticas vindas da wiki oficial em chefes, ferrão, habilidades, objetivos e regiões (Mapas), com cache local e https primeiro.

## Versão 1.1.0
Menu lateral oculto (botão ou deslizar da borda), Mapa como tela inicial com carregamento automático, novo objetivo "Obter as Vozes Uivantes" no capítulo 6 (Fog Canyon) e campos "Quando"/"Como" nas habilidades.
