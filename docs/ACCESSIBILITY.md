# Revisão de Acessibilidade — Plataforma de adoção: Catálogo (WCAG 2.2 AA e LBI)

Checklist e evidências de acessibilidade do catálogo público e do formulário de interesse, alinhados à **WCAG 2.2 nível AA** e à **Lei Brasileira de Inclusão da Pessoa com Deficiência (Lei nº 13.146/2015, art. 63)**.

Status: provisório, pendente de revisão (2026-12-08).

Referências complementares: [../DESIGN.md](../DESIGN.md) (§3 e §6), [TESTING.md](TESTING.md) e [../design/telas.md](../design/telas.md).

## 1. Escopo da revisão

- Rotas cobertas: `/`, `/{slug}`, `/{slug}/animais/{id}` `/{slug}/animais/{id}/interesse`, `/{slug}/doar`, `/{slug}/privacidade` e estados `404` / vazio / carregando / erro.
- Perfis visuais testados:
  - ONG com cor escura (`patas-do-vale`, `#0F766E` -> texto `#FFFFFF` sobre destaque, link `#0F766E`).
  - ONG com cor quente média (`lar-dos-bigodes`, `#B45309` -> texto `#FFFFFF` sobre destaque, link `#B45309`).
  - ONG com cor clara de baixo contraste (`ong-clara`, `#F59E0B` -> texto `#000000` sobre destaque, fallback `#1C1917` para links/textos sobre fundo claro).
- Viewports verificados: desktop (`1280x800`) e mobile (`390x844`), além de ampliação de texto e preferência `prefers-reduced-motion: reduce`.

## 2. Checklist WCAG 2.2 AA e LBI (art. 63)

| Critério | Requisito | Como é atendido no catálogo | Verificação automatizada |
|---|---|---|---|
| **1.1.1 Conteúdo não textual (A)** | Imagens informativas com `alt` descritivo; elementos decorativos ignorados por leitores de tela | Na ficha e no cartão da lista, a foto usa o texto salvo pela ONG ou, sem ele, o nome do animal (na ficha, a posição "Foto X de Y" é anunciada por `aria-live`); QR Code SVG usa `role="img"` + `aria-label` com nome da ONG; ícones Lucide e miniaturas decorativas usam `aria-hidden="true"` ou `alt=""`. | `tests/catalog/animal-list.test.tsx`, `tests/catalog/animal-detail.test.tsx`, `tests/donations/pix-card.test.tsx`, `e2e/a11y.spec.ts` |
| **1.3.1 Informações e relações (A)** | Landmarks semânticos, hierarquia única de cabeçalhos e rótulos ligados a campos | `<header>`, `<nav aria-label="Navegação principal">`, `<main id="conteudo">`, `<footer>`; `<h1>` único por página sem pular níveis; `<label htmlFor>` visível em todos os campos; especificações do animal em `<dl>/<dt>/<dd>`. | `e2e/a11y.spec.ts`, `@axe-core/playwright` |
| **1.3.5 Identificar finalidade da entrada (AA)** | Campos pessoais com `autocomplete` adequado | `nome` usa `autoComplete="name"`; `telefone` usa `type="tel"`, `inputMode="tel"`, `autoComplete="tel"`. | `components/interest/interest-form.tsx`, `e2e/a11y.spec.ts` |
| **1.4.1 Uso da cor (A)** | Cor nunca é o único indicador de estado | Selos (`StatusBadge`) combinam ponto + texto explícito (`Disponível`, `Em tratamento`); alertas combinam ícone + título + cor; erros de formulário exibem texto descritivo abaixo do campo. | `tests/catalog/animal-list.test.tsx`, `tests/interest/interest-form.test.tsx` |
| **1.4.3 Contraste mínimo (AA)** | >= 4,5:1 para texto normal e >= 3:1 para texto grande, independentemente da cor da ONG | `lib/theme/contrast.ts` calcula luminância relativa WCAG em runtime: `--ong-accent-foreground` escolhe `#FFFFFF` ou `#000000` (maior razão); `--ong-accent-text` faz fallback para `#1C1917` se `ong.cor` ficar abaixo de 4,5:1 sobre `#FFFFFF` ou `#FAFAF9`. | `tests/theme/contrast.test.ts`, `@axe-core/playwright` (`ong-clara`, `patas-do-vale`, `lar-dos-bigodes`) |
| **1.4.10 Refluxo (AA)** | Sem rolagem horizontal em `390px` e `320px` | Layout mobile-first; `break-all` em `pix.chave`, `pix.copia_e_cola` e e-mails longos; truncamento seguro no nome da ONG no cabeçalho. | `e2e/a11y.spec.ts` (assert `scrollWidth <= clientWidth` em `390px`), `e2e/narrow.spec.ts` (`320px`) |
| **1.4.11 Contraste não textual (AA)** | Bordas de campos e controles com >= 3:1 contra o fundo | Token `--border-input: #8C857E` (~3,7:1 sobre `#FFFFFF`) em `Input`, `CheckboxField` e botões secundários. | `DESIGN.md` §3.1, `app/globals.css`, `@axe-core/playwright` |
| **2.1.1 / 2.1.2 Teclado e sem armadilha (A)** | 100% operável via teclado | Navegação por `Tab`/`Shift+Tab`, ativação por `Enter`/`Space`, setas da galeria como botões e troca de miniaturas (fotos 2 em diante; a capa volta pelas setas sobre a foto) com `ArrowLeft`, `ArrowRight`, `Home` e `End`; zero armadilhas de foco. | `tests/catalog/animal-detail.test.tsx`, `e2e/a11y.spec.ts` |
| **2.3.3 / Movimento reduzido** | Respeitar `prefers-reduced-motion: reduce` | Regra global em `app/globals.css` e `motion-reduce:animate-none` em skeletons e spinners. | `app/globals.css`, `e2e/a11y.spec.ts` |
| **2.4.1 Ignorar blocos (A)** | Skip link funcional como primeiro elemento focável | `<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>` visível no foco e movendo foco para `<main id="conteudo" tabIndex={-1}>`. | `e2e/a11y.spec.ts` |
| **2.4.7 / 2.4.11 Foco visível (AA)** | Anel de foco nítido e não encoberto por cabeçalho fixo | `:focus-visible` com `outline: 2px solid var(--focus-ring)` e `outline-offset: 2px`; `scroll-padding-top` desconta o cabeçalho fixo. | `app/globals.css`, `e2e/a11y.spec.ts`, `e2e/narrow.spec.ts` |
| **2.5.8 Tamanho do alvo (AA)** | Alvos de clique/toque confortáveis (>= 24px WCAG 2.2 AA; meta de 44x44px do `DESIGN.md`) | `min-h-11` (`44px`) em botões, links de navegação, links de rodapé, link de voltar e área clicável de checkboxes. | `e2e/a11y.spec.ts` |
| **3.1.1 Idioma da página (A)** | Idioma principal declarado | `<html lang="pt-BR">` em `app/layout.tsx` e em todos os protótipos HTML. | `@axe-core/playwright` |
| **3.3.1 / 3.3.2 / 3.3.3 Erros de entrada (A/AA)** | Rótulos claros, identificação e sugestão de correção de erros | Validação inline com resumo (`role="alert"`), `aria-invalid="true"`, `aria-describedby` apontando para a mensagem do campo e foco automático no primeiro campo inválido; dados mantidos em 422 e 429. | `tests/interest/interest-form.test.tsx`, `e2e/interest.spec.ts` |
| **4.1.2 / 4.1.3 Nome, papel, valor e mensagens de status (A/AA)** | Atributos ARIA válidos e anúncios dinâmicos sem roubar foco | `role="status"` em skeletons com `aria-busy`/`aria-label`; `role="progressbar"` com `aria-valuenow`/`aria-valuemin`/`aria-valuemax`/`aria-valuetext` nas campanhas; `role="status"` + `aria-live="polite"` na cópia de Pix e confirmação de interesse; campo isca `site` com `aria-hidden="true"` e `tabIndex={-1}`. | `tests/donations/pix-card.test.tsx`, `tests/donations/campaigns.test.tsx`, `e2e/a11y.spec.ts` |

## 3. Achados corrigidos durante a revisão

1. **Atributo `aria-label` em `<div>` sem `role` nos skeletons de carregamento**: detectado pelo `@axe-core/playwright` (`aria-prohibited-attr`, WCAG 4.1.2). Adicionado `role="status"` nos estados de carregamento das rotas (`app/[slug]/doar/loading.tsx`, `app/[slug]/privacidade/loading.tsx`) e dos protótipos HTML (`t01`, `t02`, `t04`, `t05`).
2. **Foco automático no primeiro erro 422 após resposta da API**: durante a submissão os inputs ficam `disabled`, impedindo `.focus()` síncrono antes do re-render. Corrigido com fila de foco em `useEffect` após sair do estado `submitting`, garantindo retorno imediato do foco ao campo com erro para teclado e leitor de tela.
3. **HTTP 404 real em rotas de animal inexistente ou de outra ONG**: removido `loading.tsx` com streaming acima de `/{slug}/animais/[id]` para evitar retorno HTTP 200 mascarando `notFound()`.
4. **Contraste WCAG 1.4.3 no estado `:hover` de botões `--ong-accent` (`lar-dos-bigodes`, `#B45309`)**: detectado pelo `@axe-core/playwright` contra a API real. Usar `hover:opacity-92` sobre fundo branco clareava `#B45309` para `#BA611D` (contraste `4,36:1` contra `#FFFFFF`, abaixo de `4,5:1`). Substituído pelo token calculado `--ong-accent-hover`, que escurece 12% quando o texto é `#FFFFFF` e clareia 12% quando o texto é `#000000`, garantindo contraste no `:hover` sempre maior ou igual ao repouso.

## 4. Automação no CI e verificação manual pendente

- **CI (`.github/workflows/ci.yml`)**: o job `E2E · Acessibilidade (Playwright + axe)` executa `yarn build` e `yarn test:e2e` (desktop `1280x800` e mobile `390x844`) com `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) em todas as rotas e estados contra o servidor de contrato simulado.
- **Verificação integrada local**: `yarn test:e2e:real` executa a jornada completa com `@axe-core/playwright` e capturas contra o `ong-api` real (`http://localhost:8000`) para `patas-do-vale` e `lar-dos-bigodes`.
- **Pendência para revisão antes de produção**: sessão manual exploratória com leitor de tela real (VoiceOver macOS/iOS e NVDA/TalkBack) e validação em dispositivo móvel físico, conforme `docs/TESTING.md` §3.
