# Lucas World Portfolio

Portfólio interativo em 3D de Lucas Domingos, desenvolvedor backend C# e .NET.

O visitante escolhe um aventureiro e passeia por uma pequena vila em blocos, inspirada em Cube World. Cada construção representa um projeto, e quem trabalha nela conta como ele funciona. Quem prefere ir direto ao ponto encontra projetos, perfil, trajetória, competências e contato na mesma página, sem precisar explorar.

![Entrada da vila, com a placa do portfólio e o portal de madeira](docs/screenshots/entrada-final.jpg)

## Projetos apresentados

| Na vila | Projeto | Situação |
| --- | --- | --- |
| Clínica | [ClinicAgent](https://github.com/lucas1vs/ClinicAgent): agendamento para clínicas, com um assistente de IA controlado pelas regras do backend | Concluído |
| Banco | [PFM](https://github.com/lucas1vs/PFM): API de finanças pessoais | Concluído |
| Academia em obras | Fitness | Em construção |

A enfermeira e o banqueiro fazem uma visita guiada, respondem a perguntas e entregam um livro sobre o projeto. O mestre de obras fala da academia, que ainda não tem visita.

## Tecnologias

React 19, TypeScript, Vite, Three.js com React Three Fiber, CSS Modules, Vitest e ESLint. O site é estático: não há backend, banco de dados nem rastreamento de visitantes. A vila, os personagens e as ilustrações são gerados por código.

## Executar localmente

Requer Node.js 22.22.2 ou mais recente da linha 22, ou 24.15 ou mais recente da linha 24.

```bash
npm ci
npm run dev
```

O site abre em http://localhost:5173/cube-world-portfolio/.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Verifica os tipos e gera o site em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run typecheck` | Verifica só os tipos |
| `npm run lint` | ESLint, sem tolerar avisos |
| `npm test` | Testes automatizados |
| `npm run generate:art` | Gera de novo as ilustrações em `src/features/` |

## Publicação

O site é preparado para o GitHub Pages em `https://lucas1vs.github.io/cube-world-portfolio/`. Dois workflows cuidam do repositório:

- `ci.yml` roda verificação de tipos, lint, testes e build em cada Pull Request e na `main`.
- `deploy.yml` gera o build e publica `dist/` a cada push na `main`. Também pode ser executado à mão, em Actions > Publicar no GitHub Pages > Run workflow.

**Configuração necessária, uma única vez:** em Settings > Pages > Build and deployment, escolha **GitHub Actions** em Source. Sem isso, o workflow de publicação falha, e o CI não é afetado.

O caminho `/cube-world-portfolio/` está em `base`, no `vite.config.ts`. Se o site mudar de endereço, atualize também os endereços completos do `index.html` (canônico, Open Graph e dados estruturados). `metadata.test.ts` confere se todos combinam e se repetem o perfil.

A política de conteúdo (CSP) entra no HTML durante o build, pelo `vite.config.ts`, e só libera arquivos do próprio site. Para usar um serviço externo, inclua o endereço dele ali. As actions dos workflows são fixadas pelo commit, e o Dependabot propõe as atualizações toda semana.

Não há `robots.txt` nem `sitemap.xml`: buscadores só leem o `robots.txt` na raiz do domínio, que pertence a outro repositório, e o site tem uma única página.

## Dispositivos e desempenho

- **Computador:** WASD ou setas para caminhar, arrastar com o mouse para olhar, rolagem para aproximar, E para conversar, L para abrir o livro e Esc para pausar. O cursor fica sempre visível, e conversar, abrir o livro e pausar também têm botão.
- **Tela cheia:** no computador, começa em Entrar na vila e termina com F11. Um toque no Esc só pausa, mas os navegadores sempre permitem sair segurando essa tecla. Nas versões sem `keyboardLock` nem Keyboard Lock (Firefox antes da 151 e Safari antes da 26.4), um único Esc já sai.
- **Celular e tablet:** analógico à esquerda, arraste para olhar, pinça para aproximar e botões para conversar, abrir o livro e pausar. Em aparelhos com mouse e toque, vale o que foi usado por último.
- **Sem 3D:** se o navegador não abrir a cena, uma ilustração fica no lugar e o resto da página funciona normalmente.
- **Movimento reduzido:** com essa preferência ligada no sistema, vento, água, bandeiras e transições param. Os moradores continuam andando.
- **Custo da cena:** cerca de 469 mil triângulos no total e, ao explorar, 273 mil por quadro em média, porque a GPU pula as áreas fora da vista. O desempenho ainda não foi medido em celulares físicos.

## Organização

| Pasta em `src/` | Conteúdo |
| --- | --- |
| `app/` | Composição da página |
| `content/` | Perfil, trajetória, competências, projetos e diálogos em dados tipados, sem React nem Three.js |
| `features/village/` | Tela de entrada e vila 3D |
| `features/player/` | Personagem, controles, câmera e colisões |
| `features/npcs/` | Moradores: modelos, comportamento e poses |
| `features/guided-tour/` | Visitas guiadas, que usam `dialogue/` e `book/` |
| `features/character-select/` | Escolha do aventureiro e do apelido |
| `features/quick-access/` | Menu, projetos, sobre, trajetória, competências e contato |
| `shared/` | O que mais de uma funcionalidade usa |

Fora de `src/`, `public/` guarda o ícone e a imagem de compartilhamento, e `scripts/art/` gera as ilustrações.

### Onde mexer

- **Perfil, competências e projetos:** `content/profile.ts`, `content/skills.ts`, `content/journey.ts` e `content/projects.ts`. O conteúdo segue o repositório de cada projeto: o que ainda não existe nunca deve aparecer como pronto.
- **Planta da vila:** `village/world/layout.ts` tem a posição de tudo. As medidas de colisão ficam em `world/explorable.ts` e `world/footprints.ts`. `world/` e `voxel/` não usam React e podem ser testados sem GPU.
- **Modelo espalhado pelo mapa:** use `ScatteredModel`, que separa as cópias por área. Para poucas cópias, `InstancedModel` basta.
- **Morador:** modelo em `npcs/models.ts` e lugar, gestos e trajeto em `village/world/residents.ts`.
- **Conversa ou visita:** textos em `content/`, uma entrada em `guided-tour/guides.ts` e o alcance em `village/world/interactions.ts`.
- **Aventureiro:** nome em `player/roster.ts`, desenho em `player/models/`, `npm run generate:art` e o retrato em `character-select/portraits.ts`.
- **Obra da academia:** quando o projeto existir, troque o modelo `gym` em `village/scene/Buildings.tsx`, os volumes em `footprints.ts` e retire o canteiro (`SITE_*` em `layout.ts`).
- **O que se move sozinho** deve ler `villageClock`, e não o tempo do quadro. É isso que faz a pausa valer para a vila inteira.

## Decisões técnicas

- **Modelos gerados por código:** não há arquivos 3D para baixar. Só as faces visíveis viram malha, faces iguais são unidas e a sombra dos cantos já vem na cor dos vértices.
- **3D carregado à parte:** a página, com a ilustração e os textos, aparece antes do Three.js. Por isso o build avisa que `VillageCanvas` passa de 500 kB: é quase todo o Three.js, e dividir o arquivo não reduziria o que se baixa.
- **Vila dividida em áreas:** o chão, as árvores e o capim são desenhados em áreas de 32 unidades. São algumas chamadas de GPU a mais em troca de não processar o que está atrás da câmera.
- **Desenho sob demanda:** na apresentação e na pausa, a cena só é redesenhada quando algo muda.
- **Sombra da vila calculada uma vez:** os personagens usam uma sombra simples no chão. Vento, água e bandeiras se movem na GPU, sem custo de CPU por planta.
- **Sem motor de física nem pathfinding:** círculos e caixas bastam para uma vila plana, e os moradores seguem trajetos fixos.
- **Movimento fora do estado do React:** posição e câmera ficam em referências e são atualizadas a cada quadro.
- **Câmera que contorna:** sem espaço atrás do personagem, ela desvia para o lado livre, e as copas próximas se dissolvem em pontilhado.
- **Conversa e livro no mesmo estado:** os dois nunca aparecem juntos, e uma ação que não vale no momento é ignorada.
- **Nada é salvo:** aventureiro, apelido e visitas valem até a página ser recarregada.
- **TypeScript 6.0:** o `typescript-eslint` atual exige versão anterior à 6.1.

Projeto pessoal com arte original, sem vínculo com o jogo Cube World.
