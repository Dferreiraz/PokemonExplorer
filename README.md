# Pokémon Explorer

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![PokéAPI](https://img.shields.io/badge/Data-Pok%C3%A9API-EF5350)
![License](https://img.shields.io/badge/License-MIT-yellow)

**Explore o universo Pokémon de duas maneiras: com uma experiência moderna de exploração ou através de uma Pokédex retrô interativa.**

Pokémon Explorer é uma aplicação web em React que reúne duas experiências complementares em um único projeto: a praticidade de um explorador moderno e a identidade nostálgica de uma Pokédex clássica.

---

## Visão geral

### Explorer

- Catálogo com mais de 1.000 Pokémon.
- Busca por nome e número.
- Filtros pelos 18 tipos elementais.
- Navegação paginada.
- Cards com sprites.
- Modal de detalhes com estatísticas, habilidades e imagens oficiais.
- Navegação entre Pokémon sem perder o contexto.
- Favoritos no `IndexedDB` (com migração do `localStorage`), exportar/importar JSON e filtro rápido "Apenas favoritos".
- Toggle de sprite shiny e botão "Copiar link" no modal.

### Pokédex Retrô

- Chassi retrô com identidade visual própria e dois painéis.
- Busca por nome ou número.
- Navegação sequencial com retorno cíclico entre o primeiro e o último Pokémon.
- Seis abas: Informações, Estatísticas, Evoluções, Variações, Habilidades e Habitat.
- Favoritos, alternância shiny (com fallback) e cópia do link da ficha.
- Navegação por teclado e estados de carregamento/erro no visor.
- Layout responsivo.

---

## Screenshots

| Tela | Desktop (1440×900) | Mobile (390×844 @2x) |
| --- | --- | --- |
| Home | ![Home desktop](docs/screenshots/home-desktop.png) | ![Home mobile](docs/screenshots/home-mobile.png) |
| Explorer | ![Explorer desktop](docs/screenshots/explorer-desktop.png) | ![Explorer mobile](docs/screenshots/explorer-mobile.png) |
| Modal de detalhes | ![Modal desktop](docs/screenshots/modal-desktop.png) | ![Modal mobile](docs/screenshots/modal-mobile.png) |
| Pokédex Retrô | ![Pokédex desktop](docs/screenshots/pokedex-desktop.png) | ![Pokédex mobile](docs/screenshots/pokedex-mobile.png) |

---

## Tecnologias

| Tecnologia     | Utilização                          |
| -------------- | ----------------------------------- |
| React 19       | Construção da interface             |
| Vite 8         | Ambiente de desenvolvimento e build |
| JavaScript     | Lógica da aplicação                 |
| Tailwind CSS 3 | Estilização e responsividade        |
| React Router 7 | Navegação e gerenciamento de rotas  |
| PokéAPI        | Dados e informações dos Pokémon     |
| Vitest         | Testes unitários                    |
| Playwright     | Smoke E2E opcional (Chrome local)    |
| ESLint         | Padronização e análise do código    |
| Prettier       | Formatação consistente              |

---

## Arquitetura & Endpoints

### Camadas

```text
Componentes (UI) → Hooks (estado) → api/index.js (fachada)
                                        │
                    ┌───────────────────┼───────────────────┐
                    ▼                   ▼                   ▼
              pokeapi.js/pokedex.js   http.js            normalize.js
              (casos de uso)      (fetch, timeout,      (API → formato
                    │              abort, ApiError)      previsível da UI)
                    ▼
                 cache.js (TTL 10 min + deduplicação de in-flight)
```

- **`src/pages` / `src/routes`**: composição das telas e rotas.
- **`src/components`**: UI agrupada por domínio (`common`, `explorer`, `home`, `layout`, `pokedex`).
- **`src/hooks`**: estado, efeitos, navegação, prefetch e debounce.
- **`src/api`**: única camada que conhece a PokéAPI.
- **`src/lib`**: utilitários puros (classes de tipo, estilos da Pokédex, helpers de ID).

### Endpoints consumidos

| Endpoint | Uso |
| --- | --- |
| `GET /pokemon?limit=100000&offset=0` | Índice completo (nome + URL) para busca local |
| `GET /pokemon/{id ou nome}` | Detalhe: sprites, tipos, stats, habilidades, medidas |
| `GET /pokemon-species/{id}` | Descrição, gênero, geração, habitat, taxa de captura, variedades |
| `GET /evolution-chain/{id}` | Linha evolutiva |
| `GET /ability/{nome}` | Efeito das habilidades |
| `GET /type` | Lista dos tipos disponíveis |
| `GET /type/{nome}` | Membros do tipo e relações de dano |

### Estratégias de dados

- Normalização na fronteira (`normalize.js`): a UI nunca lida com o payload cru.
- Cache em memória com TTL configurável e deduplicação de requisições simultâneas.
- `AbortController` na Pokédex (cancelamento real ao trocar de Pokémon) e no Explorer para carregamentos canceláveis.
- Prefetch em idle dos vizinhos da Pokédex (`id ± 1`).
- Keep-previous-data: o chassi da Pokédex permanece montado enquanto a próxima ficha carrega.
- Code splitting por rota com `React.lazy` + `Suspense`.

A URL base da API pode ser configurada por `VITE_API_BASE_URL` (veja `.env.example`).

---

## Estrutura do projeto

```text
PokemonExplorer/
├── .github/workflows/ci.yml
├── docs/screenshots/
├── e2e/smoke.mjs
├── public/
│   ├── favicon.svg
│   └── og-image.png
├── src/
│   ├── api/            # config, http, cache, normalize, pokeapi, pokedex (+ testes)
│   ├── assets/         # explorer-art.webp
│   ├── components/
│   │   ├── common/     # Button, BrandMark, Icons, PageShell, ErrorBoundary...
│   │   ├── explorer/   # SearchBar, TypeFilter, Grid, Card, Modal, estados...
│   │   ├── home/       # Hero, ModeSelector, previews, StatsStrip
│   │   ├── layout/     # SiteHeader, SiteFooter
│   │   └── pokedex/    # PokedexDevice, painéis, chrome, abas, status
│   ├── hooks/          # estado, prefetch, modal, debounce, preload de imagem
│   ├── layouts/        # AppLayout (casca + Suspense)
│   ├── lib/            # utilitários puros e estilos
│   ├── pages/          # Home, Explorer, Pokedex, About, NotFound
│   ├── routes/         # AppRoutes (lazy por rota)
│   ├── styles/         # entrada do Tailwind
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── presentation.md
├── package.json
├── tailwind.config.js
└── vite.config.js
```

> `presentation.md` traz uma análise técnica mais profunda (decisões, diagnóstico de transições da Pokédex e roteiro de apresentação).

---

## Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 20+ (CI usa Node 22)
- npm

### Instalação

```bash
git clone https://github.com/Dferreiraz/PokemonExplorer.git
cd PokemonExplorer
npm install
```

Opcionalmente, configure a API:

```bash
cp .env.example .env
```

### Desenvolvimento

```bash
npm run dev
```

Acesse o endereço exibido pelo Vite no terminal.

### Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run preview` | Pré-visualiza o build |
| `npm run lint` | ESLint (inclui regras de a11y e hooks) |
| `npm test` | Testes unitários com Vitest |
| `npm run test:watch` | Vitest em modo watch |
| `npm run test:e2e` | Smoke E2E com Playwright (requer Chrome/Edge) |
| `npm run format` | Formata com Prettier |
| `npm run format:check` | Verifica a formatação |

---

## Rotas

| Rota           | Descrição                              |
| -------------- | -------------------------------------- |
| `/`            | Página inicial                         |
| `/explorer`    | Explorador moderno de Pokémon          |
| `/pokedex/:id` | Pokédex retrô de um Pokémon específico |
| `/about`       | Informações sobre o projeto            |

Exemplos: `/pokedex/1` (Bulbasaur), `/pokedex/25` (Pikachu), `/pokedex/6` (Charizard).

---

## Testes e qualidade

```bash
npm run lint
npm test
npm run build
```

- **19 testes unitários** cobrindo normalização de dados e cache (TTL, deduplicação, remoção).
- **Smoke E2E opcional** (`npm run test:e2e`) cobrindo Home → Explorer → modal → shiny → favorito → copiar link → Pokédex, validando clipboard, persistência e erros de console.
- ESLint com `jsx-a11y`, `react-hooks` e `react-refresh`.
- CI no GitHub Actions: lint → test → build em pushes e pull requests.
- Acessibilidade: skip link, foco gerenciado, tablist com teclado, ARIA e `prefers-reduced-motion`.

---

## Roadmap

- [ ] Demo pública e link no README.
- [ ] Testes de integração (React Testing Library) e E2E com axe.
- [x] Smoke E2E com Playwright (Chrome local).
- [ ] Migração para TypeScript (ou JSDoc + PropTypes).
- [ ] Cache persistente e suporte offline (PWA).
- [ ] Storybook ou galeria de componentes do design system.
- [ ] Internacionalização (PT-BR/EN).
- [x] Favoritos com IndexedDB, exportar/importar JSON e alternância shiny.
- [ ] Comparação de Pokémon.
- [ ] Monitoramento de erros e analytics.

---

## Objetivos do projeto

- Organização e arquitetura de aplicações React.
- Consumo e tratamento de APIs.
- Componentização e reutilização.
- Gerenciamento de estado e navegação.
- Experiência do usuário e acessibilidade.
- Responsividade, performance e otimização de requisições.

## Créditos

- **PokéAPI:** fornecimento dos dados utilizados na aplicação.
- **Pokémon:** franquia pertencente à Nintendo, The Pokémon Company e Game Freak.

Projeto independente, desenvolvido para fins educacionais e de portfólio, sem vínculo oficial com as empresas responsáveis pela franquia.

## Licença

Distribuído sob a [licença MIT](LICENSE).

---

**Desenvolvido por [Dferreiraz](https://github.com/Dferreiraz)**
