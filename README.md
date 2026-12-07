# Pokémon Explorer

**Explore o universo Pokémon de duas maneiras: com uma experiência moderna de exploração ou através de uma Pokédex retrô interativa.**

Pokémon Explorer é uma aplicação web desenvolvida em React que reúne duas experiências complementares em um único projeto. A proposta é combinar a praticidade de um explorador moderno com a identidade visual nostálgica de uma Pokédex clássica.

---

## Visão geral

O projeto oferece duas formas de explorar os Pokémon:

### Explorer

Uma experiência moderna, voltada à descoberta e consulta de Pokémon.

- Catálogo com mais de 1.000 Pokémon.
- Busca por nome e número.
- Filtros por tipo.
- Navegação paginada.
- Cards com sprites.
- Modal com informações detalhadas.
- Estatísticas, habilidades e imagens oficiais.
- Navegação entre Pokémon sem perder o contexto.

### Pokédex Retrô

Uma experiência inspirada nos dispositivos clássicos da franquia Pokémon, reproduzida em uma interface interativa de dois painéis.

- Design retrô com identidade visual própria.
- Busca por nome ou número.
- Navegação entre Pokémon, com retorno cíclico entre o primeiro e o último.
- Seis abas de informações:
  - Informações
  - Estatísticas
  - Evoluções
  - Variações
  - Habilidades
  - Habitat
- Navegação por teclado.
- Estados de carregamento e erro.
- Layout responsivo.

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
| ESLint         | Padronização e análise do código    |

## API

Os dados são obtidos através da [**PokéAPI**](https://pokeapi.co/), uma API pública que disponibiliza informações sobre Pokémon, espécies, habilidades, tipos, evoluções e muito mais.

O projeto utiliza uma camada própria de acesso e normalização dos dados, com cache para reaproveitamento de requisições.

## Estrutura do projeto

```text
Pokemon Explorer/
├── public/
├── src/
│   ├── api/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   ├── explorer/
│   │   ├── layout/
│   │   └── pokedex/
│   ├── hooks/
│   ├── layouts/
│   ├── lib/
│   ├── pages/
│   │   ├── Explorer/
│   │   ├── Home/
│   │   └── Pokedex/
│   ├── routes/
│   ├── styles/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/)
- npm

### Instalação

Clone o repositório:

```bash
git clone https://github.com/Dferreiraz/Pokemon-Explorer.git
```

Entre na pasta:

```bash
cd Pokemon-Explorer
```

Instale as dependências:

```bash
npm install
```

Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

Acesse o endereço apresentado pelo Vite no terminal.

### Build de produção

Para gerar a versão de produção:

```bash
npm run build
```

Para executar a versão gerada localmente:

```bash
npm run preview
```

### Verificação de código

```bash
npm run lint
```

## Rotas

| Rota           | Descrição                              |
| -------------- | -------------------------------------- |
| `/`            | Página inicial                         |
| `/explorer`    | Explorador moderno de Pokémon          |
| `/pokedex/:id` | Pokédex retrô de um Pokémon específico |
| `/about`       | Informações sobre o projeto            |

Exemplos:

- `/pokedex/1` — Bulbasaur
- `/pokedex/25` — Pikachu
- `/pokedex/6` — Charizard

## Interface

As duas experiências possuem identidades visuais próprias, mas compartilham a estrutura e a navegação da aplicação.

> Screenshots do projeto serão adicionados aqui.

\<!-- Sugestão de imagens: - Home / Menu principal - Explorer - Modal de detalhes - Pokédex retrô — Informações - Pokédex retrô — Estatísticas -->

## Objetivos do projeto

O Pokémon Explorer também é um projeto de aprendizado e evolução técnica, desenvolvido com foco em:

- Organização e arquitetura de aplicações React.
- Consumo e tratamento de APIs.
- Componentização e reutilização de código.
- Gerenciamento de estado e navegação.
- Experiência do usuário e acessibilidade.
- Responsividade.
- Tratamento de erros e estados de carregamento.
- Performance e otimização de requisições.

## Créditos

- **PokéAPI:** fornecimento dos dados utilizados na aplicação.
- **Pokémon:** franquia pertencente à Nintendo, The Pokémon Company e Game Freak.

Este é um projeto independente, desenvolvido para fins educacionais e de portfólio, sem vínculo oficial com as empresas responsáveis pela franquia Pokémon.

---

**Desenvolvido por [Dferreiraz](https://github.com/Dferreiraz)**