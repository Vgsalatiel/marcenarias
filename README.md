# Marcenaria Artesanal

Landing page para uma marcenaria artesanal, com um configurador 3D interativo de móveis planejados. Projeto criado originalmente em HTML/CSS/JS puro e migrado para **React + TypeScript** como peça de portfólio.

> 🔗 Este projeto é usado como demonstração de portfólio pessoal — mostra a migração de um site estático para uma SPA em React, incluindo a reescrita de uma cena Three.js imperativa para um componente React controlado por estado.

## Visão geral

O site tem duas páginas:

- **Home (`/`)** — landing page institucional: hero com prévia do configurador, números da empresa, serviços, "como funciona", portfólio em mosaico com filtro por categoria, depoimentos, chamada para o configurador e formulário de contato.
- **Configurador 3D (`/3d`)** — ferramenta interativa onde o visitante escolhe um tipo de móvel (guarda-roupa, armário ou estante), ajusta dimensões e material, e visualiza o resultado em uma cena 3D renderizada com [Three.js](https://threejs.org/), com controles de câmera, wireframe e animação de abertura de portas.

## Tecnologias

- [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 6](https://vitejs.dev/) — build tool e dev server
- [React Router 7](https://reactrouter.com/) — roteamento entre Home e Configurador
- [Three.js](https://threejs.org/) — renderização 3D do configurador
- CSS puro (sem framework de UI), organizado em `global.css` (tokens de cor/tipografia no `:root`) e `configurator.css`
- Tipografia: Space Grotesk (títulos) + Inter (texto)

## Funcionalidades

- Barra de contato + navbar fixa no topo, com menu mobile
- Contador animado nas estatísticas (dispara ao entrar na viewport)
- Animações de entrada ao rolar a página (`IntersectionObserver`)
- Filtro de portfólio por categoria (móveis / cozinhas / externos)
- Formulário de contato com validação e feedback de envio
- Configurador 3D:
  - Construção procedural do móvel (paredes, divisórias, gavetas, portas, prateleiras) de acordo com o tipo e as opções escolhidas
  - Portas de abrir (com dobradiça alternada) ou deslizantes, com animação
  - Depois de gerado, o modelo se atualiza automaticamente a cada alteração (dimensões, portas, cor…)
  - Nº de portas limitado pela largura do móvel (mínimo de 25 cm por porta)
  - Reset de câmera, modo wireframe e abertura/fechamento de portas
  - Resumo do projeto configurado, com link direto para o formulário de orçamento

## Estrutura do projeto

```
src/
├── components/
│   ├── layout/       # TopBar, Navbar, Footer, WhatsappFloat, ScrollManager — usados nas duas páginas
│   └── home/         # Seções da landing page (Hero, Stats, Servicos, ComoFunciona, Portfolio, Depoimentos, ChamadaConfigurador, Contato)
├── data/              # Conteúdo estático tipado (serviços, etapas, portfólio, depoimentos, redes sociais, helper do Pexels)
├── hooks/             # Lógica reutilizável (scroll, contador, reveal on scroll, smooth scroll)
├── pages/             # Home e Configurador — compõem os componentes acima em cada rota
├── three/             # furnitureEngine.ts — encapsula toda a cena Three.js (câmera, luzes, construção do móvel)
├── types/             # Tipos e constantes do configurador (FurnitureConfig, materiais, limites de dimensão)
├── styles/            # CSS global e do configurador
├── App.tsx            # Rotas (react-router)
└── main.tsx           # Ponto de entrada
```

## Como rodar

Requer Node.js 18+.

```bash
npm install
npm run dev       # inicia o servidor de desenvolvimento (Vite)
```

Outros scripts:

```bash
npm run build     # type-check + build de produção em dist/
npm run preview   # serve o build de produção localmente
npm run lint      # lint com ESLint (config em .eslintrc.cjs)
```

## Deploy

O build (`dist/`) é um site estático, mas usa rotas no navegador (`/3d`). O servidor precisa
devolver o `index.html` para qualquer rota que não seja um arquivo — senão abrir `/3d`
diretamente (ou dar F5 nele) retorna 404. Exemplos:

- **Netlify:** arquivo `public/_redirects` com `/* /index.html 200`
- **Vercel:** `vercel.json` com `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`
- **Nginx:** `try_files $uri /index.html;`

## Configurações de conteúdo

- **Nome da marca:** `src/data/marca.ts` (navbar e rodapé) e `index.html` (título e meta tags)
- **WhatsApp:** `src/data/whatsapp.ts`
- **Redes sociais:** `src/data/social.ts` — os ícones do rodapé só aparecem quando a URL é preenchida.
- **Formulário de contato:** ainda **não envia** a mensagem (o envio é simulado em `src/components/home/Contato.tsx`). Falta definir o e-mail/serviço de destino.

## Notas sobre a migração (HTML/JS → React/TS)

- Toda manipulação direta do DOM (`classList.toggle`, `querySelectorAll`, etc.) foi substituída por estado do React e hooks customizados.
- A engine 3D (antigo `3d.js`, usando Three.js via CDN/globals) foi portada para uma classe TypeScript (`src/three/furnitureEngine.ts`), consumida por um componente React que apenas gerencia `refs` e chama seus métodos (`mount`, `build`, `resetCamera`, `toggleWireframe`, `toggleDoors`, `dispose`) — a cena é limpa corretamente no unmount para evitar leak de contexto WebGL.
- A rota `/3d` é carregada via `React.lazy`, já que o bundle do Three.js é o maior do projeto e só é necessário quando o visitante entra no configurador.
- Durante a migração foi identificado e corrigido um bug real do site original: o filtro do portfólio não escondia os itens já revelados pela animação de scroll, por um empate de especificidade CSS entre as classes `.oculto` e `.visivel-anim`.

## Imagens

As fotos usadas no portfólio são do [Pexels](https://www.pexels.com/), sob a [Pexels License](https://www.pexels.com/license/) (uso livre, sem necessidade de atribuição). Os créditos originais:

- Cozinha planejada — Pexels
- Armário/wardrobe — Pexels
- Deck externo — Pexels
- Mesa de jantar — Pexels
- Bancada gourmet (cozinha) — Pexels
- Pergolado — Pexels

## Código legado

A versão original em HTML/CSS/JS puro foi preservada em [`legacy-static-site/`](legacy-static-site/) para referência.
