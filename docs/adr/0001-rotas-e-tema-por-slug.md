# ADR 0001 — Rotas por `/{slug}` e tema dinâmico com contraste WCAG calculado

- Status: provisório, pendente de revisão (2026-12-08)
- Data: 2026-12-08

## Contexto
O catálogo é white label (uma experiência própria por ONG), mas no MVP não há suporte a domínio próprio nem subdomínio por ONG. Além disso, cada ONG escolhe a própria cor de destaque no painel (`ong.cor`), o que pode incluir tons claros (como amarelo) ou escuros (como azul-marinho), com risco de quebrar a legibilidade e a conformidade WCAG 2.2 AA / LBI.

## Decisão
Cada ONG é servida sob o caminho `/{slug}` (`/{slug}`, `/{slug}/animais/{id}`, `/{slug}/doar`, `/{slug}/privacidade`), compartilhando uma base visual neutra (`#FAFAF9`, `#FFFFFF`, `#1C1917`, `#57534E`, `#E7E5E4`). O layout de `app/[slug]/layout.tsx` injeta a cor da ONG (padrão `#0F766E`) em CSS custom properties e calcula o texto sobre a cor da ONG (`#000000` ou `#FFFFFF`) pela razão de contraste WCAG. Quando `ong.cor` não atingir contraste >= 4,5:1 contra o fundo claro (`#FFFFFF` / `#FAFAF9`), links e textos soltos usam `#1C1917` em vez da cor da ONG.

## Alternativas consideradas
- **Subdomínio por ONG (`{slug}.plataforma.exemplo`)**: exige DNS wildcard, configuração extra de TLS e dificulta o ambiente local (`localhost:3001`); fica como evolução futura junto com domínio próprio.
- **Paleta pré-definida de 5 cores fechadas**: reduziria liberdade de marca da ONG e exigiria mudar o contrato `openapi.yaml` (`cor` já é hexadecimal livre `^#[0-9a-fA-F]{6}$`).
- **Gerar escala completa de 10 tons em runtime**: aumenta complexidade desnecessariamente quando a identidade neutra com um destaque controlado já resolve o MVP.

## Consequências
- Positivas: funciona imediatamente em `localhost:3001`, garante isolamento visual por URL e impede regressões de contraste mesmo com cores arbitrárias.
- Negativas e riscos: URLs públicas carregam o prefixo `/{slug}` até existir domínio próprio; migrar para domínio próprio depois exigirá middleware de host -> slug.
- Impacto em testes e design: exige testes unitários na função de contraste (`lib/theme/contrast.ts`) com matriz de cores claras/escuras e validação no `@axe-core/playwright` com duas ONGs de cores opostas.
