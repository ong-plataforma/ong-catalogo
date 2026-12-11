# Estratégia de testes — Plataforma de adoção: Catálogo

Decisão de quais testes valem para cada parte do catálogo público. Partes definidas em [ARCHITECTURE.md](ARCHITECTURE.md). Histórias e critérios em [PRD.md](PRD.md).

Status: provisório, pendente de revisão (2026-12-08).

## 1. Formato da suíte
- Formato: Troféu (base estática forte, camada principal em testes de componente/integração com API simulada via MSW e poucas jornadas E2E com Playwright + `@axe-core/playwright`).
- Por quê: o risco principal do catálogo está na integração entre marca dinâmica, validação de contrato da API, formulário LGPD, geração local de QR Code Pix e acessibilidade em mobile e desktop — não em funções matemáticas isoladas.

## 2. Testes por parte

Uma linha para cada parte existente em [ARCHITECTURE.md](ARCHITECTURE.md).

| Parte | Risco principal | Tipos aplicados | Ferramenta | Roda em | Fora de escopo e motivo |
|---|---|---|---|---|---|
| Rotas e layout por ONG (`/{slug}`) | Vazamento de marca/dados entre ONGs, 404 mal tratado, rota quebrada | estático, integração, E2E, visual | Vitest + MSW; Playwright (desktop e 390px) | local, PR | Testes de carga no Next.js no PR (sem SLA no MVP) |
| Componentes e design system | Estado/variante quebrada, regressão visual, falha de foco/teclado | estático, componente, visual, acessibilidade | Vitest + Testing Library; Playwright screenshots; `@axe-core/playwright` | local, PR | Storybook no MVP (protótipos HTML + testes cobrem o catálogo pequeno) |
| Tema dinâmico e contraste white label | Cor clara ou escura da ONG gerar texto ilegível (< 4,5:1) no tema claro ou escuro | estático, unitário, acessibilidade | Vitest (matriz de cores claras/escuras/borda em claro e escuro — ADR-0008); `@axe-core/playwright` em light e dark | local, PR | - |
| Cliente da API e validação de contrato | Resposta divergente de `openapi.yaml`, erro RFC 9457 mal mapeado | estático, integração, contrato | `openapi-typescript` + `tsc`; Vitest + MSW + Zod | local, PR | Chamar `ong-api` real no PR de unidade/integração (fica para E2E integrado) |
| Fluxo de interesse (LGPD + WhatsApp) | Envio sem 18+ ou sem ciência do aviso, erro 422/429 quebrando UX, telefone em URL/log | componente, integração, E2E, segurança, acessibilidade | Vitest + Testing Library + MSW; Playwright + `@axe-core/playwright` | local, PR | Abertura real do aplicativo WhatsApp (validar apenas href/URL retornada). Cobre também a confirmação sem WhatsApp (`whatsapp_url: null`, sem botão) e `method="post"` no formulário (envio antes da hidratação não põe dado na URL) |
| Doação por Pix e campanhas | QR Code não corresponder a `pix.copia_e_cola`, botão de cópia sem feedback, cálculo de moeda/progresso errado | unitário, componente, integração, E2E, acessibilidade | Vitest (decodificação/payload e formatação BRL); Playwright + `@axe-core/playwright` | local, PR | Liquidação bancária real de Pix (a plataforma não intermedia pagamentos) |
| Infra, build e observabilidade | Build quebrado, segredo commitado, regressão de desempenho | estático, segurança, smoke, desempenho | `tsc`, ESLint, Prettier, `gitleaks`, `yarn audit`, Lighthouse CI | local (lefthook), PR, nightly | k6 no MVP (catálogo é leitura pública de baixo tráfego inicial) |

"Roda em": `local` (pré-commit via `lefthook` ou sob demanda), `PR` (CI bloqueante), `nightly` (checagem periódica de desempenho quando publicado).

## 3. Testes do projeto inteiro
- Estático: `tsc --noEmit` (`yarn typecheck`), `yarn lint`, `yarn prettier --check` e `gitleaks` no `lefthook.yml` e no CI.
- Smoke: verificar renderização sem erro HTTP 500 das 5 rotas (`/{slug}`, `/{slug}/animais/{id}`, `/{slug}/animais/{id}/interesse`, `/{slug}/doar`, `/{slug}/privacidade`) e retorno 404 para slug inexistente no primeiro passo do E2E e após cada deploy.
- Regressão: toda a suíte unitária/componente/integração roda em cada PR; todo bug corrigido entra com teste de regressão que falha antes da correção no mesmo PR.
- Aceitação: cada critério de aceite das histórias US-06, US-07, US-10 e US-11 em [PRD.md](PRD.md) possui ao menos um teste automatizado mapeado na seção [Rastreabilidade](#5-rastreabilidade).
- Exploratório: antes de cada marco de demonstração (semanas 7 e 9), sessão guiada de 30 minutos em celular real/emulado (390px) e desktop testando duas ONGs com cores contrastantes (uma escura, uma clara), leitor de tela (VoiceOver) e navegação só por teclado.
- Não funcionais:
  - Acessibilidade: `@axe-core/playwright` com padrão `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa` (zero violações críticas ou sérias) em todas as rotas e estados + checklist WCAG 2.2 AA e LBI em [ACCESSIBILITY.md](ACCESSIBILITY.md) (issue #6).
  - Desempenho: meta LCP < 2,5 s, CLS < 0,1, Lighthouse Performance >= 90 e Accessibility >= 95 (rodando em preview/nightly).
  - Segurança: `yarn audit` + `gitleaks` + teste garantindo que nome e telefone do formulário de interesse não aparecem na URL nem em `console.log`/`console.error`.
  - Compatibilidade: Chromium (desktop 1280x800, mobile 390x844 e, em `e2e/narrow.spec.ts`, 320x640) obrigatório no CI; Safari/WebKit verificado antes da demonstração.

## 4. Regras
- Cada teste roda no nível mais baixo que detecta o defeito; evitar duplicar casos de borda no E2E quando o teste de componente/unitário já cobre.
- Regras puras (contraste WCAG, validação Zod, formatação de centavos/BRL, montagem do QR Code) nascem com teste junto ou antes do código (TDD).
- Dependência externa nunca é real nos testes de PR: usar MSW com fixtures aderentes a `../ong-api/openapi.yaml`. Em testes ponta a ponta integrados locais, usar `ong-api` local com seed fictício — nunca produção.
- Dados de teste: factories/fixtures fictícias em `tests/fixtures/` representando duas ONGs fictícias (ex.: `patas-do-sul` com `#0F766E` e `raio-de-sol` com `#F59E0B`), sem dado pessoal real e sem marca de ONG real.
- Flaky: corrigir ou abrir issue de quarentena em até 1 semana; nunca reexecutar cegamente até ficar verde.
- Cobertura: alarme de 80% de linhas/ramificações em `lib/` (cliente da API, contratos Zod, tema/contraste, Pix e formatação). Cobertura é sinal de ponto cego, não meta burocrática.
- Capturas de tela obrigatórias no Playwright: todo cenário E2E salva prints de estado inicial, transições intermediárias e resultado final (desktop e 390px), comparados com os protótipos em `design/prototypes/` e `design/screenshots/`.
- Estados de tela (`e2e/estados.spec.ts`, só desktop-chromium): erro e limite (429) da lista, ficha (erro, 404), formulário (validação, 422, 429, enviando, enviado, indisponível, falha de envio), aviso e Pix (carregando, erro, 404) e cópia (copiado, falha de cópia) em claro 1440, claro 320 e escuro 1440, com mocks de rota e prints em `test-results/estados` (ou `SHOT_DIR`). Regressão do erro de layout da ONG: cenários `/ong-falha/*`.

## 5. Rastreabilidade

| História (PRD) | Critério de aceite | Teste(s) planejado(s) | Nível |
|---|---|---|---|
| US-06 | Marca da ONG (`name`, `logo_url`, `color` com contraste legível em claro e escuro) e lista apenas de animais publicados não adotados com paginação por cursor | `tests/theme/contrast.test.ts`, `tests/catalog/animal-list.test.tsx`, `e2e/catalog.spec.ts`, `e2e/a11y.spec.ts` | unitário, integração, E2E + a11y |
| US-06 | Ficha do animal em `/{slug}/animais/{id}` com fotos, metadados e história; 404 para slug/id inexistente ou de outra ONG | `tests/catalog/animal-detail.test.tsx`, `e2e/catalog.spec.ts` | integração, E2E + a11y |
| US-06 | Slide de até 10 fotos (capa primeiro, miniaturas a partir da foto 2, texto alternativo ou nome), cartão da lista com `thumbnail_url` e o mesmo texto alternativo, e rodapé da ONG | `tests/catalog/animal-detail.test.tsx`, `tests/catalog/animal-list.test.tsx`, `tests/catalog/ong-footer.test.tsx`, `e2e/catalog.spec.ts` | componente, E2E |
| US-06, US-07 | Telas em 320 px sem rolagem horizontal, cabeçalho só com Doar e avisos de 429/409 no formulário não cobertos pelo cabeçalho fixo (regressão) | `e2e/narrow.spec.ts` | E2E |
| US-07 | Formulário exige `name`, `phone`, `is_adult` e ciência de `privacy_notice_version`; envia POST com campo isca `website` vazio e encaminha para `whatsapp_url` (ou confirmação sem link quando `null`); trata 422 e 429; zero PII em URL/log | `tests/interest/interest-form.test.tsx`, `e2e/interest.spec.ts` | componente/integração, E2E + a11y |
| US-07 | Aviso de privacidade em `/{slug}/privacidade` exibe ONG controladora, plataforma operadora, prazo de 12 meses, direitos LGPD e `privacy_email` | `tests/privacy/privacy-page.test.tsx`, `e2e/privacy.spec.ts` | integração, E2E + a11y |
| US-10 | Página `/{slug}/doar` gera QR Code local a partir de `pix.payload`, exibe chave/copia e cola com cópia acessível, aviso na falha de cópia e estado vazio quando `pix` é nulo | `tests/pix/qrcode.test.ts`, `tests/donations/pix-card.test.tsx`, `e2e/donations.spec.ts` | unitário, componente, E2E + a11y |
| US-11 | Página `/{slug}/doar` lista campanhas ativas com meta, arrecadado em BRL e barra de progresso acessível, além de estado vazio sem campanhas e erro isolado no bloco de campanhas, sem ocultar o Pix | `tests/donations/campaigns.test.tsx`, `e2e/donations.spec.ts` | componente/integração, E2E + a11y |

## 6. Comandos

```bash
yarn lint && yarn typecheck   # análise estática (ESLint + Prettier + TypeScript)
yarn test                     # Vitest (unitário + componente + integração com MSW)
yarn test:e2e                 # Playwright + @axe-core/playwright (desktop e 390px)
yarn api:types                # regenera tipos TS a partir de ../ong-api/openapi.yaml
```

## 7. Pronto (Definition of Done) para PR
- [ ] Testes novos ou alterados cobrem a mudança no nível certo conforme a tabela da seção 2
- [ ] Suíte completa (`lint`, `typecheck`, `test`, `test:e2e` quando tocar UI) verde no CI
- [ ] Bug corrigido entra com teste de regressão
- [ ] Alterações de tela seguem o protótipo em `design/telas.md`, incluem capturas desktop/390px e passam no `@axe-core/playwright`
- [ ] Este arquivo, `docs/PRD.md`, `docs/ARCHITECTURE.md` e `DESIGN.md` atualizados se o comportamento ou estratégia mudou
