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

Já existem `village/` (tela de entrada), `character-select/` (espaço reservado) e `quick-access/` (menu, projetos, sobre e contato). As demais pastas de `features/`, como `player/` e `dialogue/`, chegam com as próximas etapas.

## Decisões técnicas

- **TypeScript 6.0:** o `typescript-eslint` atual exige versão anterior à 6.1.
- **CSS Modules:** já vêm no Vite e dispensam outra dependência.
- **Ilustrações geradas por código:** `scripts/art/` monta a cena em voxels e a projeta em SVG. Os SVGs ficam versionados e não devem ser editados à mão. É arte original, sem recursos extraídos de Cube World.
- **Fonte Rubik local:** instalada por `@fontsource-variable/rubik`, sem requisição a serviços externos.
- **Dependências sob demanda:** Three.js e bibliotecas relacionadas entram só na etapa da cena 3D.
