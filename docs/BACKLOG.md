# Backlog — Plataforma de adoção: Catálogo

Fonte de referência das issues do MVP do catálogo público. Depois de criadas no GitHub, a issue é a fonte de verdade e este arquivo serve de mapa histórico.

Status: provisório, pendente de revisão (2026-12-08).

## epic: Fundação
id: fundacao
labels: epic

Base do projeto antes da implementação das telas: documentação (PRD, arquitetura, estratégia de testes), design system, identidade visual neutra, protótipos HTML e revisão de acessibilidade.

## epic: MVP
id: mvp
labels: epic
depende: fundacao

Histórias públicas do PRD (US-06, US-07, US-10 e US-11) entregues em fatias verticais consumindo o contrato `ong-api/openapi.yaml`.

## docs(a11y): revisão de acessibilidade (LBI e WCAG 2.2 AA)
id: a11y
labels: fundacao
pai: fundacao

Issue no GitHub: #6. Checklist de acessibilidade (WCAG 2.2 AA e LBI) para o catálogo público e o formulário de interesse, aplicado nos protótipos e automatizado com `@axe-core/playwright` no CI.

Aceite: critérios de contraste dinâmico, teclado, landmarks, formulários e live regions documentados em `DESIGN.md` e `docs/TESTING.md`, com automação no CI.

## docs(design): arquitetura, testes, identidade e protótipos
id: docs-design
labels: fundacao, design
pai: fundacao

Issue no GitHub: #13. Fechar em estado provisório `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/TESTING.md`, `docs/BACKLOG.md`, `DESIGN.md`, `design/brand/`, os 5 protótipos HTML em `design/prototypes/`, capturas desktop/390px em `design/screenshots/` e inventário em `design/telas.md`.

Aceite: todos os documentos sem marcadores de preenchimento, 5 protótipos com estados completos e capturas conferidas em PR com CI verde.

## feat(catalog): marca por ONG, lista, animal e interesse (US-06 e US-07)
id: us-06-07
labels: feature
pai: mvp
depende: docs-design

Issue no GitHub: #14. Inicializar o app Next.js (App Router, TypeScript, Tailwind, shadcn/ui, `openapi-typescript`, Zod, Vitest, Playwright e `@axe-core/playwright`) na porta `3001` e implementar as rotas `/{slug}`, `/{slug}/animais/{id}` (com formulário de interesse LGPD que leva ao WhatsApp) e `/{slug}/privacidade`.

Critérios de aceite (US-06 e US-07):
- Dado uma ONG com nome, logo, cor e animais publicados não adotados, quando acesso `/{slug}`, então vejo a marca da ONG com contraste WCAG legível e apenas os animais dela (com paginação por cursor); `/{slug}/animais/{id}` exibe fotos, dados e história; `slug` ou `id` inexistente ou de outra ONG retorna 404.
- Dado o formulário de interesse em `/{slug}/animais/{id}`, quando informo nome, telefone, confirmo 18+ e declaro ciência do aviso de privacidade (`/{slug}/privacidade`), então o pedido é enviado para a API com `aviso_versao` e campo isca vazio e recebo o link `whatsapp_url`; erros 422 aparecem por campo, 429 orienta aguardar e nenhum dado pessoal aparece em URLs ou logs.

## feat(donations): doação por Pix e campanhas (US-10 e US-11)
id: us-10-11
labels: feature
pai: mvp
depende: us-06-07

Issue no GitHub: #15. Implementar a rota `/{slug}/doar` com geração local de QR Code a partir de `pix.copia_e_cola`, exibição e cópia da chave Pix e do código copia e cola, listagem de campanhas ativas com progresso em BRL e estados vazio, carregando e erro.

Critérios de aceite (US-10 e US-11):
- Dado uma ONG com chave Pix configurada, quando acesso `/{slug}/doar`, então vejo o QR Code gerado localmente a partir de `pix.copia_e_cola`, a chave e o copia e cola com feedback acessível ao copiar; sem chave cadastrada, vejo estado vazio claro.
- Dado campanhas ativas da ONG, quando acesso `/{slug}/doar`, então vejo meta, valor arrecadado em BRL e barra de progresso acessível na cor da ONG; sem campanhas ativas, vejo estado vazio sem ocultar o bloco de Pix.
