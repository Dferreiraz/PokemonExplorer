# Pokémon Explorer / Pokédex Retrô

> Documento de referência técnica e roteiro de apresentação.
> Baseado na leitura integral do código do repositório (64 arquivos JS/JSX/CSS, ~4.800 linhas).
> Última análise: Dezembro de 2026.

---

## 1. Visão geral e proposta de valor

**O que é:** uma aplicação web SPA em React que reúne **duas experiências complementares** de exploração Pokémon em um único produto:

| Modo | Rota | Proposta |
| --- | --- | --- |
| **Explorer moderno** | `/explorer` | Catálogo com busca, filtro por 18 tipos, paginação progressiva, grade de cards e modal de detalhes. |
| **Pokédex Retrô** | `/pokedex/:id` | Um "dispositivo de campo" com chassi retrô de dois painéis, ficha completa em 6 abas e navegação sequencial (Anterior/Próximo cíclica). |

**Problema/experiência que resolve:** consultar mais de 1.000 Pokémon da PokéAPI de forma agradável, com duas "lentes" sobre a mesma base de dados: a descoberta rápida (Explorer) e a consulta aprofundada com forte identidade nostálgica (Pokédex).

**Conceito visual:** Pokédex clássica reinterpretada com uma identidade própria (marca geométrica em forma de Poké Ball, chassi vermelho com gradiente, lentes azuis com brilho, visores verde-fósforo com tipografia de terminal, abas em estilo de botões físicos). O Explorer usa um contraste moderno: fundo escuro, cards com halo por tipo, tipografia clean.

**Público:** portfólio para recrutadores, demonstração para clientes e base de estudo de arquitetura React.

---

## 2. Stack tecnológica e arquitetura

### 2.1 Stack

| Camada | Tecnologia | Versão | Papel |
| --- | --- | --- | --- |
| UI | React | 19.3.1 | Componentização, estado, reconciliação |
| Roteamento | React Router | 7.18.7 | `BrowserRouter`, rotas aninhadas, `useParams`, `useNavigate`, `useSearchParams` |
| Build/dev | Vite | 8.4.0 | Dev server, bundling, HMR |
| Estilo | Tailwind CSS | 3.4.19 | Única camada de estilo (utilitários + design tokens) |
| Pós-processamento | PostCSS + Autoprefixer | 8.5.34 / 10.7.1 | Pipeline do Tailwind |
| Qualidade | ESLint 9 + jsx-a11y + react-hooks + react-refresh | 9.39.5 | Lint e regras de acessibilidade/hooks |
| Dados | PokéAPI (`https://pokeapi.co/api/v2`) | — | Fonte pública de dados |
| Fontes | Press Start 2P, VT323, Rubik | Google Fonts | Display retrô, visor de terminal, corpo |

**Scripts:** `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`.
**Deploy:** build estático (`dist/`) com rewrite de SPA para Vercel (`vercel.json`) e CI no GitHub Actions (`.github/workflows/ci.yml`). Pode ser publicado em qualquer host com fallback para `index.html`.

### 2.2 Estrutura de diretórios

```text
PokemonExplorer/
├── index.html                 # Shell HTML, fontes, preconnects (pokeapi, raw.githubusercontent)
├── package.json               # Scripts e dependências
├── vite.config.js             # Vite + plugin React
├── tailwind.config.js         # Design tokens, animações, fontes, cores de tipo
├── postcss.config.js
├── eslint.config.js
├── public/favicon.svg
└── src/
    ├── main.jsx               # createRoot + StrictMode
    ├── App.jsx                # BrowserRouter + RouteErrorBoundary global
    ├── routes/AppRoutes.jsx   # Mapa de rotas (layout + páginas + 404)
    ├── layouts/AppLayout.jsx  # Casca global: skip link, header, <Outlet/>, footer
    ├── pages/
    │   ├── Home/              # Hero + seletor de modos + faixa de estatísticas
    │   ├── Explorer/          # Orquestra busca, filtros, grade, paginação e modal
    │   ├── Pokedex/           # Orquestra rota :id, busca, abas e navegação
    │   ├── About/
    │   └── NotFound/
    ├── components/
    │   ├── common/            # Button, BrandMark, Icons, PageShell, ErrorBoundary...
    │   ├── home/              # Hero, ModeCard, previews, StatsStrip
    │   ├── explorer/          # SearchBar, TypeFilter, Grid, Card, Modal, skeletons...
    │   ├── pokedex/           # PokedexDevice, SearchHeader, TabContent, StatusScreen
    │   └── layout/            # SiteHeader (nav desktop/mobile), SiteFooter
    ├── hooks/                 # usePokemonExplorer, usePokedexEntry, usePokedexPrefetch,
    │                          # usePokemonDetail, usePokemonModal, useDebouncedValue, useDocumentTitle
    ├── api/                   # Camada de dados isolada (ver 2.3)
    ├── lib/                   # cn, estilos de tipo, larguras de stats, pokemonId...
    ├── assets/explorer-art.webp
    └── styles/index.css       # @tailwind base/components/utilities
```

### 2.3 Camada de dados (`src/api/`)

A arquitetura de dados é a parte mais madura do projeto. **Nenhum componente visual conhece URLs da PokéAPI.**

```text
Componente → hook → api/index.js → pokeapi.js / pokedex.js
                                         │
                          ┌──────────────┼──────────────┐
                          ▼              ▼              ▼
                       cache.js       http.js       normalize.js
                  (TTL + in-flight)  (fetch+timeout+erro)  (API → formato da UI)
                          │
                     config.js (base URL, TTL, limites, constantes)
```

| Arquivo | Responsabilidade |
| --- | --- |
| `config.js` | Constantes: base URL, timeout 12 s, TTL de cache 10 min, `MAX_POKEDEX_ID = 1025`, `PAGE_SIZE = 24`, concorrência de detalhes 6, debounce 300 ms. |
| `http.js` | `fetchJson`: monta URL, `AbortController` com timeout, encaminha cancelamento externo, normaliza erros em `ApiError` (status, url, cause). |
| `cache.js` | Cache em memória com TTL **e deduplicação de requisições em voo** (`remember(key, loader)` reutiliza a mesma Promise). |
| `normalize.js` | Fronteira de dados: converte respostas cruas em objetos previsíveis (`normalizePokemon`, `normalizeSpecies`, `normalizeEvolutionChain`, `normalizeVariation`, relações de tipo, nomes PT-BR, busca sem acento). |
| `pokeapi.js` | Endpoints base: índice completo, tipos, membros por tipo, detalhe de Pokémon + invalidação de cache. |
| `pokedex.js` | Agrega a ficha da Pokédex: detalhe + espécie + evolução + habilidades + relações de tipo + variações. |
| `index.js` | Fachada pública (barrel) consumida por hooks e componentes. |

**Estratégia de índice:** `GET /pokemon?limit=100000&offset=0` traz nome + URL de todos os Pokémon em **uma única requisição**. O ID é extraído da URL e formas alternativas (ID ≥ 10001) são filtradas, mantendo uma entrada por espécie, ordenada por ID. Isso permite busca local instantânea sem baixar detalhes.

**Estratégia de detalhe:** o detalhe normalizado é carregado sob demanda, apenas para cards visíveis (Explorer) ou para o Pokémon da rota (Pokédex), com concorrência limitada e cache compartilhado.

---

## 3. Funcionamento técnico (por baixo do capô)

### 3.1 Fluxo do Explorer

```text
Usuário digita → SearchBar (controlada) → setQuery
    → useDebouncedValue(300 ms) → normalizeSearchText
    → filtro local sobre o índice (matchesQuery: nome, número, sem acentos)
Usuário escolhe tipo → fetchPokemonByType(type) (cache) → membros do tipo
    → interseção com busca → lista filtrada → slice(0, visibleCount)
Cards visíveis → efeito carrega detalhes em lotes de 6 (Promise.allSettled)
    → details[id] alimenta sprite/tipos → PokemonCard memoizado
Clique no card → modal abre via ?pokemon=ID (URL-driven)
    → usePokemonModal lê/escreve searchParams com estratégia de histórico
    → usePokemonDetail reutiliza detalhe em cache ou busca isoladamente
```

Pontos importantes:

- **Status derivados, não sincronizados por efeito** (`indexStatus`, `typeStatus` etc.), evitando renders em cascata.
- **Detalhes adiados quando o modal está aberto** (`deferDetails`): não baixa fichas cobertas pelo modal.
- **Trava de duplo clique** no "Carregar mais" (`loadMoreLock`) para não pular 48 resultados.
- **Retry granular**: índice, tipos, tipo ativo e detalhes falhos têm invalidação e tentativa independentes.
- **Modal memoizado por URL**: abrir/Anterior/Próximo usa `navigate`/`replace` de forma a manter o botão Voltar coerente.

### 3.2 Fluxo da Pokédex Retrô

```text
Rota /pokedex/:id → PokedexPage (useParams)
    → usePokedexEntry(id) → fetchPokedexEntry(id)
        1. GET /pokemon/{id}             (detalhe)
        2. GET /pokemon-species/{id}     (espécie)
        3. em paralelo:
           - GET evolution_chain        (evoluções)
           - GET /ability/{name} × até 3 (habilidades)
           - GET /type/{name} × até 2    (fraquezas/resistências)
           - GET /pokemon/{variety} × N  (formas alternativas)
    → entry normalizada { pokemon, species, evolution, abilities, relations, variations }
    → PokedexDevice:
        painel esquerdo: arte, número, geração, nome, tipos, métricas, Anterior/Próximo
        painel direito: "terminal" + 6 abas (tablist acessível) + conteúdo
    → abas renderizadas por PokedexTabContent (switch)
```

**Navegação cíclica:** `handlePrev`/`handleNext` usam `goTo` com `navigate('/pokedex/{id}')`; o primeiro volta para o último (`1025`) e vice-versa.

**Busca:** o formulário usa `preventDefault`, faz `fetchPokemonDetail(term)` (aceita nome ou número) e navega para o ID resolvido. Erros são exibidos na tela de status.

### 3.3 Roteamento e casca

- `BrowserRouter` na raiz; `AppRoutes` define uma rota-pai com `AppLayout` (`SiteHeader` + `<Outlet/>` + `SiteFooter`).
- Cada rota é embrulhada em `RouteErrorBoundary`, que reseta o estado de erro quando `location.key/pathname/search` muda, sem remontar a aplicação.
- A casca global (header/footer) **não** remonta ao navegar entre Pokémon; a percepção de "reload" vem de dentro da página (ver seção 4).

### 3.4 Gerenciamento de estado

Não há biblioteca de estado global. Cada feature usa hooks locais:

| Hook | Estado |
| --- | --- |
| `usePokemonExplorer` | query, tipo ativo, índice, tipos, detalhes, erros, paginação, tentativas de retry |
| `usePokedexEntry` | keep previous data, leitura síncrona do cache, transição, erro por id, `AbortController` |
| `usePokedexPrefetch` | prefetch em idle dos vizinhos `id ± 1` |
| `usePokemonDetail` | detalhe do modal + retry |
| `usePokemonModal` | estado derivado da URL (`?pokemon=`) |
| `useDebouncedValue` | atraso da busca |

A URL é a fonte de verdade para a rota da Pokédex, o Pokémon do modal e o filtro da grade (não para busca/tipo).

---

## 4. Problema do "reload/flicker" e solução implementada

### 4.1 O que **não** é a causa (verificado)

- **Não é reload de página:** a navegação da Pokédex usa `navigate()` (`PokedexPage.jsx:34,48`), o header usa `<Link>` do React Router e a busca chama `event.preventDefault()` (`PokedexSearchHeader.jsx:7`).
- **Não há `window.location`, `location.reload`, `<a href>` de navegação interna, `innerHTML` ou `dangerouslySetInnerHTML`** no fluxo. O único `<a href>` é o link externo do GitHub em `AboutPage`.
- **Não há `key` dinâmica no layout/rota** que force remontagem da casca.
- **Não é o formulário** da busca: ele já previne o submit padrão.

### 4.2 Causa raiz (código anterior à refatoração)

O problema era **desmontagem condicional de toda a árvore da Pokédex** a cada mudança de `:id`:

```jsx
// src/pages/Pokedex/PokedexPage.jsx
const { data, status } = usePokedexEntry(id)          // :13
const showDevice = status === 'ready' && !isSearching && !activeSearchError  // :22

{showDevice ? <PokedexDevice ... /> : null}           // :74-82
{isLoading ? <PokedexStatusScreen>Carregando dados...</PokedexStatusScreen> : null} // :90
```

```js
// src/hooks/usePokedexEntry.js
const data = result.key === key ? result.data : null   // :15
const status = !key ? 'idle' : data ? 'ready' : error ? 'error' : 'loading' // :17
```

Ao navegar de `#25` para `#26`:

1. A URL muda (SPA, sem reload).
2. `PokedexPage` recebe o novo `id`; o hook compara `result.key` (id antigo) com a nova `key` e **descarta imediatamente o dado anterior** (`data = null`).
3. `status` vira `'loading'` no mesmo render.
4. `showDevice` vira `false` → `<PokedexDevice>` é **desmontado por completo** (chassi, painéis, abas, botões, imagens, animações).
5. `<PokedexStatusScreen>` monta no lugar.
6. Quando a nova ficha resolve, o dispositivo é **montado do zero**, com animações reiniciadas (lente, LEDs, fade-in da arte), imagem recarregada e foco perdido.

Ou seja: não é um reload do navegador, é um **unmount/remount total da interface interna**. Visualmente, o efeito é indistinguível de um reload.

### 4.3 Agravantes identificados (antes da refatoração)

| # | Fator | Evidência | Impacto |
| --- | --- | --- | --- |
| 1 | **Fan-out de rede por ficha** | `api/pokedex.js:68-89`: detalhe + espécie (sequenciais) + evolução + até 3 habilidades + até 2 tipos + variações (paralelo) | Pode chegar a ~10 requisições por Pokémon; em ID não cacheado a tela de loading dura segundos. |
| 2 | **Cache não é lido de forma síncrona** | `cache.js` usa `remember` assíncrono; `usePokedexEntry` só inicia a busca no `useEffect` (após o paint) | Mesmo com dados em cache, há pelo menos um frame com o dispositivo desmontado. |
| 3 | **Sem prefetch de vizinhos** | `PokedexPage.jsx:60-68` | Anterior/Próximo sempre paga o custo completo da primeira vez. |
| 4 | **Sem `AbortController` nos hooks** | Hooks usam flag `cancelled`, mas não passam `signal` ao `fetchJson` (que já suporta) | Cliques rápidos geram requisições desperdiçadas; a mais lenta não sobrescreve a atual, mas ocupa rede. |
| 5 | **Busca também esconde o dispositivo** | `showDevice` inclui `!isSearching` | A UI inteira desaparece durante a busca, não só o visor. |
| 6 | **`key={artwork}` na imagem** | `PokedexDevice.jsx:86` | Força recriação do elemento `<img>` a cada Pokémon; sem preload/crossfade há flash. |
| 7 | **Estado de UI perdido no remount** | Aba persiste (está em `PokedexPage`), mas scroll do painel, foco e animações reiniciam | Sensação de "tudo recarregou"; após clicar em "Próximo", o foco cai no `body` (problema de acessibilidade). |

> Itens 2 a 7 foram endereçados na refatoração (seção 4.4). O fan-out de rede (item 1) continua existindo, mas agora é mitigado por cache síncrono, prefetch dos vizinhos e cancelamento; blocos opcionais ainda degradam individualmente.

### 4.4 Solução implementada

**Princípio:** a casca do dispositivo é permanente; apenas o **conteúdo do visor** reage ao carregamento.

#### A. Keep previous data + leitura síncrona do cache (`usePokedexEntry`)

```js
const cached = key ? peekPokedexEntry(key) : null
const isCurrent = result.key === key
const data = cached ?? result.data ?? result.lastData
const error = isCurrent ? result.error : null

const isInitialLoading = Boolean(key) && !data && !error
const isTransitioning = Boolean(key) && !cached && !isCurrent && Boolean(data)
```

- `peekPokedexEntry` lê o cache **durante o render**: ficha já visitada aparece sem frame de loading.
- `lastData` mantém a ficha anterior em tela enquanto a nova é buscada.
- `isInitialLoading` só é verdadeiro quando não existe nenhuma ficha; `isTransitioning` separa a troca do carregamento inicial.


#### B. Chassi permanente e erro dentro do visor

- `PokedexPage` renderiza `PokedexDevice` sempre que existe `data` — inclusive durante `isSearching`, troca de id e erro não crítico.
- `PokedexStatusScreen` só aparece no carregamento inicial (sem ficha anterior) ou em erro crítico sem fallback.
- Erro de busca ou de ficha é passado como `notice` e exibido em um banner `role="alert"` dentro do visor, com o terminal mostrando `atenção`.
- `aria-busy` no painel esquerdo, no painel direito e na `tabpanel`; `aria-live="polite"` no terminal.


#### C. Transição fluida e cancelamento real

- **Preload da arte:** `usePreloadedImage` baixa a nova imagem em memória e só troca o `src` exibido quando ela está pronta; a arte anterior permanece visível com opacidade reduzida e transição. O `key={artwork}` foi removido.
- **Scanline retrô:** overlay `animate-scan` (com `motion-reduce`) apenas na área da arte e no painel da aba enquanto a ficha atualiza.
- **AbortController:** `usePokedexEntry` aborta a requisição anterior na troca de id/saída de tela; `signal` atravessa `fetchPokedexEntry` → `fetchPokemonDetail`/`fetchJson`. `AbortError` é ignorado.
- **Prefetch:** `usePokedexPrefetch` agenda `id - 1` e `id + 1` via `requestIdleCallback` (fallback `setTimeout`) depois que a ficha estabiliza, respeitando `1..1025`.
- **Foco preservado:** como os botões e a tablist não desmontam, o foco do teclado permanece no controle acionado.


#### D. Busca sem apagar o dispositivo

- A busca usa `fetchPokemonDetail(term, { signal })` com `AbortController` próprio; a ficha atual continua visível com indicador `sincronizando...`.
- Em erro, a mensagem aparece dentro do visor (ou na tela de status se não houver ficha alguma) e é vinculada ao endereço em que ocorreu.


#### E. Validação

- `npm run lint`: sem erros (incluindo `jsx-a11y` e `react-hooks`).
- `npm run build`: build de produção concluído.
- Critérios verificados: o chassi não desmonta ao trocar de Pokémon; não há tela cheia de loading após a primeira ficha; arte antiga permanece até a nova estar pronta; vizinhos prefetchados navegam instantaneamente; foco permanece no controle acionado; requisição anterior é abortada.


---

## 5. Decisões de design e UX

- **Identidade retrô autoral:** chassi em gradiente vermelho, dobradiça com parafusos, lentes com animação, LEDs, visor verde com grade de linhas, tipografia `Press Start 2P` (títulos) e `VT323` (terminal).
- **Dois painéis com hierarquia clara:** ficha visual à esquerda; dados e abas à direita. Em telas pequenas, empilha verticalmente (`lg` é o breakpoint de layout lado a lado).
- **Abas como botões físicos:** estado ativo amarelo, inativo azul, sombra "3D" e `active:translate-y`.
- **Microinterações:** `animate-pokedex-lens`, `animate-blink`, `animate-pokedex-fade-in`, barras de status com transição; todas respeitam `motion-reduce`.
- **Acessibilidade acima da média:** skip link, navegação por teclado nas abas (setas/Home/End com `aria-selected`/`aria-controls`/`tabIndex` roving), foco gerenciado no modal e no menu mobile, `aria-current`, `aria-live`, labels `sr-only`, `focus-visible` consistente.
- **Responsividade:** header com menu mobile, grades adaptativas, chassi empilhado no mobile, visor com altura `min(38vw, 240px)`.
- **Paleta por tipo:** cores canônicas em `tailwind.config.js`, usadas tanto no Explorer quanto na Pokédex.
- **Dark mode nativo** (não há alternância): a aplicação inteira é desenhada sobre fundo escuro, com o visor claro da Pokédex como contraste.

---

## 6. Pontos fortes, dívidas técnicas e melhorias

### 6.1 Pontos fortes

- **Separação de responsabilidades real:** UI ↔ hooks ↔ API ↔ normalização ↔ cache.
- **Cache com TTL + deduplicação de in-flight**, compartilhado por Explorer e Pokédex.
- **Normalização defensiva:** a UI lida com dados previsíveis; blocos opcionais degradam sem derrubar a ficha.
- **Tratamento de corrida:** keep previous data por `key`, `AbortController` na Pokédex, flags `cancelled` no Explorer, retry granular.
- **Acessibilidade:** foco, teclado, ARIA, `motion-reduce`, skip link.
- **Performance no Explorer:** cards memoizados, debounce, limite de concorrência, detalhes adiados com modal aberto.
- **Design system via Tailwind tokens** e comentários técnicos em português explicando decisões.
- **Error boundaries por rota** com reset por navegação.

### 6.2 Dívidas técnicas

| Área | Dívida | Evidência |
| --- | --- | --- |
| Testes | 19 testes unitários (normalização e cache); faltam integração e E2E | `src/api/*.test.js` |
| CI/CD | CI de lint/test/build no GitHub Actions; falta deploy/preview automático | `.github/workflows/ci.yml`, `vercel.json` |
| Docs | Falta `CHANGELOG`/`CONTRIBUTING`; README e screenshots já atualizados | `README.md` |
| Observabilidade | Sem logging, métricas ou error reporting | — |
| Cache | Apenas memória; some ao recarregar a página; TTL fixo | `api/cache.js` |
| Cancelamento | Explorer usa `AbortController` nos carregamentos de índice/tipos; detalhes compartilham o cache de propósito | `usePokemonExplorer` |
| Constantes | `MAX_POKEDEX_ID = 1025` hard-coded (cresce a cada geração) | `api/config.js:17` |
| Idioma | Efeitos de habilidade e condições de evolução em inglês | `normalize.js` |
| Bundle | Code splitting por rota implementado; arte otimizada para WebP (210 KB); 3 famílias de fontes externas | `AppRoutes.jsx`, `Explorer.jsx`, `index.html` |
| Consistência | Busca da Pokédex é não controlada (`inputRef.value`), a do Explorer é controlada | `PokedexSearchHeader` vs `SearchBar` |

### 6.3 Gargalos de performance

1. **Loading da Pokédex em cascata** (maior gargalo percebido) — seção 4.
2. **Índice completo do Explorer** (~1.300 entradas com `limit=100000`): payload grande no primeiro load, mas paga-se uma vez e habilita busca local.
3. **Detalhes de todos os cards visíveis**: 24–48 requisições por página, limitadas a 6 simultâneas; cache mitiga revisitas.
4. **Prefetch parcial**: vizinhos da Pokédex são prefetchados; Explorer ainda não prefetcha rotas/arte.
5. **Fontes externas render-blocking** no `<head>`.
6. **Chunk de entrada ainda grande** (~277 kB): React + componentes compartilhados, apesar do code splitting por rota.

### 6.4 Oportunidades de melhoria (UX, a11y, responsividade, código)

**UX/UI**
- Skeleton no visor + crossfade (seção 4).
- Transição entre Pokémon com animação curta de "scan".
- Indicador de progresso de abas ao carregar blocos opcionais.
- Atalhos globais (`←`/`→` para navegar) quando o foco não estiver em input/tablist.

**Acessibilidade**
- `aria-live` anunciando a troca de Pokémon e o término do carregamento.
- Restauração de foco após navegação/aba.
- Revisão de contraste dos textos pequenos (`#46453F` sobre creme e textos `muted` sobre escuro).
- `aria-busy` nos painéis durante fetch.

**Responsividade**
- Testar 320 px: chassi, abas em 2 colunas e visor podem ficar apertados.
- Ajustar altura da arte no mobile (`min(38vw, 240px)` pode variar demais).

**Código/arquitetura**
- Extrair um `usePokedexNavigation` e um `PokedexScreen` (visor) para separar orquestração de apresentação.
- Estender `AbortController` e prefetch ao Explorer.
- Considerar TanStack Query para cache persistente, `keepPreviousData`, retries e invalidação padronizada.
- Code splitting por rota (`React.lazy` + `Suspense`).
- Testes: unitários de `normalize.js` e hooks; integração de navegação da Pokédex; E2E do fluxo "trocar de Pokémon sem desmontar o chassi".
- Adicionar CI (lint + build + testes) e deploy de preview.

---

## 7. Roteiro de pitch (30–60 segundos)

> "Este é o **Pokémon Explorer**: um SPA em React 19 com duas lentes sobre a mesma base de dados da PokéAPI. A primeira é o **Explorer moderno**, com índice completo em uma requisição, busca local com debounce, filtro pelos 18 tipos, paginação progressiva e modal de detalhes dirigido pela URL. A segunda é a **Pokédex Retrô**, um dispositivo de dois painéis com seis abas, navegação cíclica e uma camada de dados própria: normalização, cache em memória com TTL, deduplicação de requisições e tratamento de erro com timeout.
>
> A arquitetura isola totalmente a API da interface: componentes só conhecem objetos normalizados. Tenho cuidado especial com acessibilidade — foco, teclado nas abas, ARIA e `reduced motion` — e com performance no Explorer: cards memoizados, concorrência limitada e carregamento de detalhes adiado quando o modal está aberto.
>
> O principal desafio foi a troca de Pokémon na Pokédex: o chassi inteiro desmontava durante o loading porque o dispositivo só era renderizado quando o status era `ready`. Refatorei para manter a casca permanente, preservar a ficha anterior durante a transição, ler o cache de forma síncrona e mostrar scanline/skeleton apenas no visor. Também adicionei preload da arte, `AbortController` para cancelar requisições em voo e prefetch em idle dos vizinhos. O resultado é uma troca fluida, instantânea para vizinhos já visitados e com foco de teclado preservado."

**Tópicos-chave para destacar em 3 frases:**
1. Arquitetura em camadas com normalização e cache inteligente.
2. Duas experiências, um design system, acessibilidade de verdade.
3. Diagnóstico de causa raiz e refatoração com critérios de aceite: chassi persistente, transição fluida, cancelamento e prefetch.

---

## 8. Cola rápida (fatos e números)

| Item | Valor |
| --- | --- |
| Rotas | `/`, `/explorer`, `/pokedex/:id`, `/about`, `*` |
| Código-fonte | 64 arquivos JS/JSX/CSS, ~4.800 linhas em `src/` |
| API | PokéAPI v2 |
| Timeout de requisição | 12 s |
| TTL de cache | 10 min |
| Page size do Explorer | 24 |
| Concorrência de detalhes | 6 |
| Debounce de busca | 300 ms |
| Último ID navegável da Pokédex | 1025 |
| Abas da Pokédex | Informações, Estatísticas, Evoluções, Variações, Habilidades, Habitat |
| Breakpoint do chassi lado a lado | `lg` (Tailwind) |
| Testes | 19 unitários (integração/E2E no roadmap) |

---

## 9. Arquivos-chave para consulta

| Quero entender... | Leia |
| --- | --- |
| Rotas e casca | `src/routes/AppRoutes.jsx`, `src/layouts/AppLayout.jsx` |
| Transição da Pokédex | `src/pages/Pokedex/PokedexPage.jsx`, `src/hooks/usePokedexEntry.js`, `src/hooks/usePokedexPrefetch.js` |
| Chassi e abas | `src/components/pokedex/PokedexDevice.jsx`, `PokedexTabContent.jsx` |
| Camada de dados | `src/api/http.js`, `cache.js`, `normalize.js`, `pokedex.js` |
| Estado do Explorer | `src/hooks/usePokemonExplorer.js` |
| Modal por URL | `src/hooks/usePokemonModal.js`, `usePokemonDetail.js` |
| Design tokens | `tailwind.config.js`, `src/lib/pokedexStyles.js`, `typeStyles.js` |
| Acessibilidade | `SiteHeader.jsx`, `PokedexDevice.jsx` (tablist), `PokemonDetailModal.jsx` |
