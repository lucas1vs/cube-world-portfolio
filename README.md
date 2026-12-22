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

Já existem `village/` (tela de entrada e vila 3D), `character-select/` (espaço reservado) e `quick-access/` (menu, projetos, sobre e contato). As demais pastas de `features/`, como `player/` e `dialogue/`, chegam com as próximas etapas.

### Vila 3D

| Caminho em `src/features/village/` | Responsabilidade |
| --- | --- |
| `VillageBackdrop.tsx` | Carrega o 3D à parte e mantém a ilustração enquanto ele não está pronto ou se falhar |
| `scene/` | Componentes React Three Fiber: terreno, construções, vegetação, decoração, atmosfera e câmera |
| `world/layout.ts` | Planta da vila: posição de tudo, estrada, caminhos e ponto de entrada (`SPAWN`) |
| `world/ground.ts` | Altura e cor do chão em qualquer ponto (`groundHeight`) |
| `world/camera.ts` | Câmera em terceira pessoa a partir de um alvo e o enquadramento da entrada ao lado da placa |
| `world/models/` | Modelos em voxels: construções, árvores, plantas e objetos |
| `voxel/` | Converte blocos em malhas, sem depender da vila |

Para mudar a vila de lugar ou acrescentar objetos, comece por `world/layout.ts`. `world/` e `voxel/` não usam React, então podem ser testados sem GPU.

## Decisões técnicas

- **TypeScript 6.0:** o `typescript-eslint` atual exige versão anterior à 6.1.
- **CSS Modules:** já vêm no Vite e dispensam outra dependência.
- **Ilustrações geradas por código:** `scripts/art/` monta a cena em voxels e a projeta em SVG. Os SVGs ficam versionados e não devem ser editados à mão. É arte original, sem recursos extraídos de Cube World.
- **Fonte Rubik local:** instalada por `@fontsource-variable/rubik`, sem requisição a serviços externos.
- **Three.js com React Three Fiber, sem Drei:** nada na cena atual precisa dos utilitários do Drei.
- **Modelos gerados por código:** não há arquivos 3D para baixar. Só as faces visíveis viram malha, faces iguais são unidas e a sombra dos cantos já vem na cor dos vértices.
- **Um material e cópias instanciadas:** árvores, flores e objetos repetidos usam uma chamada de GPU por modelo. A mata do fundo usa versões mais simples das árvores.
- **Desenho sob demanda:** a cena ainda é parada, então só é redesenhada quando a janela muda, e a sombra é calculada uma vez. A etapa de movimentação precisa trocar `frameloop` e voltar a atualizar a sombra em `VillageCanvas.tsx`.
