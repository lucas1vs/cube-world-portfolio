# Cube World Portfolio

Portfólio profissional interativo em 3D de Lucas Domingos, com estética voxel inspirada em Cube World.

Projeto em fase inicial. O desenvolvimento acontece em etapas pequenas, revisadas por Pull Request.

## Executar localmente

Requer Node.js 22.22.2 ou mais recente da linha 22, ou 24.15 ou mais recente da linha 24.

```bash
npm install
npm run dev
```

O site abre em http://localhost:5173/cube-world-portfolio/.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Verifica os tipos e gera o site em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run typecheck` | Verifica só os tipos |
| `npm run lint` | ESLint, sem tolerar avisos |
| `npm test` | Testes automatizados |
| `npm run generate:art` | Gera de novo as ilustrações em `src/features/` |

O GitHub Actions roda verificação de tipos, lint, testes e build em cada Pull Request e na `main`.

## Gerar o build

`npm run build` cria o site estático em `dist/`, com os caminhos preparados para `https://lucas1vs.github.io/cube-world-portfolio/`. Para conferir o resultado, rode `npm run preview`. A publicação no GitHub Pages ainda não está configurada.

## Organização

O código fica em `src/`, separado por responsabilidade. As pastas são criadas quando a primeira funcionalidade precisa delas.

| Pasta | Conteúdo |
| --- | --- |
| `app/` | Inicialização e composição da aplicação |
| `content/` | Perfil, projetos e diálogos em dados tipados, sem React nem Three.js |
| `features/` | Uma pasta por funcionalidade |
| `shared/` | Componentes usados por mais de uma funcionalidade |
| `test/` | Configuração dos testes |

Já existem `village/` (tela de entrada e vila 3D), `player/` (personagem, controles e câmera), `npcs/` (moradores), `interaction/` (teclas disponíveis na vila), `dialogue/` (caixa de conversa), `book/` (livro), `guided-tour/` (visitas guiadas do ClinicAgent e do PFM), `character-select/` (escolha do aventureiro e do apelido) e `quick-access/` (menu, projetos, sobre e contato).

### Vila 3D

| Caminho em `src/features/village/` | Responsabilidade |
| --- | --- |
| `VillageBackdrop.tsx` | Carrega o 3D à parte e mantém a ilustração enquanto ele não está pronto ou se falhar |
| `scene/` | Componentes React Three Fiber: terreno, construções, vegetação, decoração, atmosfera e câmera |
| `world/layout.ts` | Planta da vila: posição de tudo, estrada, caminhos e ponto de entrada (`SPAWN`) |
| `world/ground.ts` | Altura e cor do chão em qualquer ponto (`groundHeight`) |
| `world/camera.ts` | Enquadramento da apresentação, ao lado da placa |
| `world/explorable.ts` | O que bloqueia o personagem e a câmera, onde se pisa e o limite da área explorável |
| `world/residents.ts` | Moradores: lugar, gestos e trajeto de cada um |
| `world/population.ts` | Põe os moradores na vila e faz cada corpo bloquear os outros |
| `scene/villageClock.ts` | Relógio único de tudo o que se move sozinho; para fora da exploração |
| `scene/materials.ts` | Materiais, com vento, bandeiras e água animados na GPU |
| `world/footprints.ts` | Volumes simplificados das três construções |
| `world/models/` | Modelos em voxels: construções, árvores, plantas e objetos |
| `world/models/gymSite.ts`, `world/models/siteProps.ts` | Obra da academia: a construção incompleta e os objetos do canteiro |
| `scene/ConstructionSite.tsx` | Põe na cena a cerca, o portão, a placa e os materiais da obra |
| `voxel/` | Converte blocos em malhas, sem depender da vila |

Para mudar a vila de lugar ou acrescentar objetos, comece por `world/layout.ts`. `world/` e `voxel/` não usam React, então podem ser testados sem GPU.

### Obra da academia

O Fitness ainda está em construção, e a vila mostra isso: no lugar dele há uma obra. A cerca, o portão e as paredes formam uma volta fechada, então o visitante observa de fora. As posições ficam em `world/layout.ts` (`SITE_*`), as medidas de colisão em `world/explorable.ts` e `world/footprints.ts`, e `explorable.test.ts` confere que ninguém entra nem fica preso.

Quando a academia existir, troque o modelo `gym` em `scene/Buildings.tsx`, os volumes em `footprints.ts` e retire o canteiro.

### Personagem e exploração

| Caminho em `src/features/player/` | Responsabilidade |
| --- | --- |
| `useExploration.ts` | Modos apresentação, pausa e exploração, com o mouse capturado ou por toque |
| `playerInput.ts` | Teclado, mouse, rolagem e toque reunidos em uma só entrada, lida a cada quadro |
| `TouchControls.tsx` | Analógico, área da câmera e botões na tela |
| `touchGestures.ts` | Inclinação do analógico, arraste e pinça |
| `movement.ts` | Direção, aceleração, rotação e altura do personagem |
| `collision.ts` | Resolve colisões e limites com círculos e caixas |
| `orbitCamera.ts` | Câmera orbital: giro, zoom, acompanhamento e obstáculos |
| `cameraRig.ts` | Aplica a órbita à câmera e faz a passagem a partir da apresentação |
| `Player.tsx` | Coordena tudo em um único ponto de cada quadro |
| `roster.ts` | Elenco: chave, nome e grupo dos oito aventureiros |
| `models/` | Desenho em blocos de cada aventureiro e as medidas comuns |
| `adventurers.ts`, `Adventurer.tsx` | Malhas dos personagens e sua representação na cena |
| `visitorLook.ts` | Escolha do visitante e regras do apelido |
| `NameTag.tsx` | Apelido acima do personagem |
| `walkableWorld.ts` | Contrato entre o personagem e o lugar onde ele está |

Controles: WASD ou setas para caminhar, mouse para olhar, rolagem para aproximar, E para conversar e Esc para pausar.

Em telas de toque: analógico à esquerda para caminhar, arraste para olhar, pinça para aproximar e botões para conversar, abrir o livro e pausar. Em aparelhos com mouse e toque, vale o que foi usado por último.

Para um novo obstáculo bloquear a passagem, inclua a posição em `world/layout.ts` e a medida em `world/explorable.ts`. O controlador não muda.

### Escolha do aventureiro

"Entrar na vila" abre a escolha, com quatro heróis e quatro heroínas, e o apelido. A prévia não é uma cena à parte: é o próprio personagem da vila, no ponto de chegada, visto por outra câmera.

| Caminho em `src/features/` | Responsabilidade |
| --- | --- |
| `character-select/CharacterSelect.tsx` | Opções, apelido, giro da prévia e medida da área livre da tela |
| `character-select/portraits/` | Retratos das opções, gerados dos próprios modelos |
| `village/scene/CustomizationCamera.tsx` | Aproxima a câmera e mantém o personagem na área livre |
| `village/world/camera.ts` | Cálculo desse enquadramento (`framePreview`) |

Para um novo aventureiro, inclua-o em `roster.ts`, desenhe-o em `player/models/`, rode `npm run generate:art` e acrescente o retrato em `portraits.ts`. O TypeScript acusa o que faltar, e `adventurers.test.ts` confere partes, escala e blocos cortados.

### Moradores

| Caminho em `src/features/npcs/` | Responsabilidade |
| --- | --- |
| `modelParts.ts` | Proporções, cores e as seis partes comuns a todos os modelos |
| `models.ts`, `crew.ts` | Modelos em voxels: os moradores e a equipe da obra |
| `behavior.ts` | Estados (descanso, gesto, giro e caminhada), pontos do trajeto, pausas e carga |
| `pose.ts` | Transforma o estado em pose: repouso, passada e gestos |
| `Npc.tsx` | Aplica a pose ao modelo na cena |

`behavior.ts` e `pose.ts` não usam React nem Three.js. Para um novo morador, crie o modelo em `NPC_MODELS` e inclua lugar, gestos e trajeto em `world/residents.ts`. `residents.test.ts` confere a folga do trajeto em relação a construções, objetos e outros moradores. Para um novo gesto, inclua a duração em `behavior.ts` e o desenho em `pose.ts`.

Um ponto do trajeto com `cargo` faz o morador se abaixar e pegar ou deixar o que o modelo traz em `cargo`. É assim que o carregador leva pedras para dentro da obra.

Tudo o que se move sozinho deve ler `villageClock`, e não o tempo do quadro. É isso que faz a pausa valer para a vila inteira.

### Visitas guiadas

Perto da enfermeira ou do banqueiro, E inicia a conversa. A enfermeira apresenta o ClinicAgent, e o banqueiro, o PFM. Cada um responde a perguntas e entrega o próprio livro, que reabre com L ou falando com ele.

O mestre de obras usa o mesmo caminho para uma conversa curta: só falas, sem perguntas nem livro.

| Caminho em `src/` | Responsabilidade |
| --- | --- |
| `content/guidedTour.ts` | Formato do conteúdo de uma visita |
| `content/clinicagent/`, `content/pfm/` | Falas, perguntas e capítulos de cada projeto, em dados sem React |
| `content/fitness/talk.ts` | Falas do mestre de obras |
| `features/guided-tour/guides.ts` | Quem conversa (`SPEAKERS`) e, entre eles, quem apresenta um projeto (`GUIDES`) |
| `features/guided-tour/visit.ts` | Estados e transições de uma visita, em uma função pura |
| `features/guided-tour/tours.ts` | Uma visita independente por guia, só uma aberta por vez, e o livro que L abre |
| `features/guided-tour/conversation.ts` | Traduz o estado em fala e opções |
| `features/guided-tour/useGuidedTours.ts` | Liga as visitas às teclas e à captura do mouse |
| `features/guided-tour/GuidedTour.tsx` | Mostra a conversa ou o livro, nunca os dois |
| `features/dialogue/`, `features/book/` | Caixa de conversa e livro, sem conhecer os projetos |
| `features/village/world/interactions.ts` | Quem conversa e a que distância |

Para uma conversa curta, basta um conteúdo só com `tourLines`, uma entrada em `SPEAKERS` e o alcance em `interactions.ts`. Para uma nova visita, escreva o conteúdo em `content/`, acrescente o morador em `guides.ts` e o alcance em `interactions.ts`. `content/guidedTour.test.ts` confere o tamanho dos textos.

O conteúdo segue o repositório de cada projeto. Quando um deles mudar, revise a pasta correspondente: o que ainda não existe nunca deve aparecer como pronto.

## Decisões técnicas

- **TypeScript 6.0:** o `typescript-eslint` atual exige versão anterior à 6.1.
- **CSS Modules:** já vêm no Vite e dispensam outra dependência.
- **Ilustrações geradas por código:** `scripts/art/` monta a cena em voxels e a projeta em SVG. Os SVGs ficam versionados e não devem ser editados à mão. É arte original, sem recursos extraídos de Cube World.
- **Fonte Rubik local:** instalada por `@fontsource-variable/rubik`, sem requisição a serviços externos.
- **Three.js com React Three Fiber, sem Drei:** nada na cena atual precisa dos utilitários do Drei.
- **Modelos gerados por código:** não há arquivos 3D para baixar. Só as faces visíveis viram malha, faces iguais são unidas e a sombra dos cantos já vem na cor dos vértices.
- **Um material e cópias instanciadas:** árvores, flores e objetos repetidos usam uma chamada de GPU por modelo. A mata do fundo usa versões mais simples das árvores.
- **Desenho sob demanda:** a cena só é redesenhada quando algo muda. Durante a exploração, o personagem pede cada quadro; em pausa, a GPU descansa.
- **Sombra da vila calculada uma vez:** o personagem usa uma sombra simples no chão, em vez de redesenhar a vila inteira no mapa de sombra a cada quadro.
- **Sem motor de física:** o personagem é um círculo e os obstáculos são círculos e caixas. Isso cobre uma vila plana sem pulo nem objetos soltos.
- **Movimento sem estado do React:** posição e câmera ficam em referências e são atualizadas em `useFrame`.
- **A câmera contorna em vez de só encurtar:** sem espaço atrás do personagem, ela desvia para o lado livre da parede (`swing`) ou sobe diante de uma encosta (`raise`), e volta ao ângulo do mouse quando o caminho abre. O encurtamento fica como garantia de que ela nunca atravessa uma parede.
- **Construções reconhecíveis pela silhueta:** a clínica é baixa com um farol de cruz, o banco é um templo com cúpula e a academia, por enquanto, é uma obra com andaime. Letreiros e cores só reforçam a forma.
- **Folhagem que some perto da câmera:** as árvores se dissolvem em pontilhado a poucos metros, então a câmera pode passar por dentro das copas.
- **Animação procedural, sem dependências:** os personagens são peças rígidas, então cada pose é calculada direto do estado.
- **O pé apoiado não desliza:** o tamanho do passo vem da velocidade, e o pé no chão recua exatamente o que o corpo avança.
- **Trajetos fixos em vez de pathfinding:** os moradores usam a caminhada e as colisões do visitante. Quem encontra alguém à frente espera o caminho abrir.
- **Vento, água e bandeiras na GPU:** cada planta se inclina no shader, sem custo de CPU. As sombras da vila continuam calculadas uma vez, por isso o balanço das copas é pequeno e os tecidos não projetam sombra.
- **Um só lugar por vez na visita:** a conversa e o livro são valores do mesmo estado, então não há como aparecerem juntos. Uma ação que não vale no lugar atual é ignorada.
- **O toque não tem captura:** a exploração começa e para direto. Perder o foco, trocar de aba ou tocar fora da vila pausa e solta o analógico.
- **A conversa solta o mouse:** as opções funcionam com teclado, mouse e leitor de tela. Ao fechar, a captura volta no mesmo gesto; se o navegador recusar, a placa de pausa permite continuar.
- **L abre o livro mais à mão:** o do guia ao lado, se ele já o entregou, ou o último lido. Com os dois livros, o aviso na tela diz qual é.
- **Uma só cena para a escolha e a vila:** o modelo da prévia é o mesmo que depois anda, com a mesma luz e o mesmo contexto de GPU. A entrada só troca de câmera, sem carregar nada.
- **Elenco separado dos modelos:** a tela de escolha usa só nomes e retratos, então o Three.js continua fora do carregamento inicial.
- **O aventureiro e o apelido não são salvos:** valem até a página ser recarregada.
- **As visitas não são salvas:** o ponto da conversa e os livros valem até a página ser recarregada.
