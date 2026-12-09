# design/ — identidade, protótipos e capturas

Aqui vivem os artefatos visuais de **Plataforma de adoção: Catálogo**. O sistema de design completo (tokens, tipografia, componentes e regras de acessibilidade) está em [../DESIGN.md](../DESIGN.md).

Status: provisório, pendente de revisão (2026-12-08).

## Estrutura

| Caminho | Conteúdo |
|---|---|
| [telas.md](telas.md) | Inventário de telas, rotas, estados prototipados, links e status de revisão |
| [brand/](brand/) | Marca neutra **Plataforma de Adoção** (`logo-*.svg`), fallback de ONG e ilustrações próprias (`illustrations/`) |
| [prototypes/](prototypes/) | Protótipos HTML estáticos (um por tela) com alternador de estados e alternador de cor de ONG fictícia |
| [screenshots/](screenshots/) | Capturas em desktop (`1280 px`) e mobile (`390 px`) de cada protótipo |

## Como visualizar os protótipos
- Abra qualquer arquivo `design/prototypes/t0*.html` no navegador.
- A barra superior escura permite alternar entre todos os estados (`Padrão`, `Vazio`, `Carregando`, `Erro`, etc.) e entre duas ONGs fictícias (*Instituto Patas do Sul* `#0F766E` e *Abrigo Raio de Sol* `#F59E0B`) para conferir o cálculo de contraste WCAG.
- Adicione `?clean=1` na URL para ocultar a barra do protótipo (usado na geração das capturas em `screenshots/`).

## Fluxo de revisão
1. Cada tela nasce a partir das histórias de [../docs/PRD.md](../docs/PRD.md) e do contrato `../ong-api/openapi.yaml`.
2. Os protótipos usam exclusivamente os tokens definidos em [../DESIGN.md](../DESIGN.md) e cobrem padrão, vazio, carregando e erro em desktop (`1280 px`) e mobile (`390 px`).
3. Durante o MVP provisório, todos os itens permanecem com status `provisório, pendente de revisão (2026-12-08)` até a revisão final do Lucas.
4. Alterações visuais na implementação mantêm o protótipo e o `DESIGN.md` sincronizados no mesmo PR.

## Aprovação (vale após o MVP)

IDV primeiro: a linha B00 de `telas.md` precisa estar `aprovada` antes de prototipar a primeira tela. Tela sem status `aprovada` não é implementada, nem mudança visual relevante em tela existente. Fluxo: `rascunho` -> `em revisão` -> `aprovada` -> `implementada`; só o Lucas aprova.

A exceção do plano do MVP (`ong-api/docs/plano-mvp.md`) dispensa essa espera apenas até a revisão final.
