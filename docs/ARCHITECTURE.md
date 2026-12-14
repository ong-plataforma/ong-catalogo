# Arquitetura — Plataforma de adoção: Catálogo

Visão das partes do catálogo público e de como se conectam ao `ong-api`. Cada parte abaixo corresponde a uma linha em [TESTING.md](TESTING.md). Decisões difíceis de reverter ficam em [adr/](adr/). Telas e protótipos ficam em [../design/telas.md](../design/telas.md).

Status: provisório, pendente de revisão (2026-12-08).

## 1. Contexto

- O que o sistema faz: entrega o catálogo público white label de cada ONG em `/{slug}`, listando apenas animais publicados e não adotados, apresentando ficha detalhada com formulário de interesse (que registra na fila da ONG e encaminha ao WhatsApp), aviso de privacidade (LGPD) e página de doação por Pix com campanhas ativas ([PRD.md](PRD.md)).
- Quem usa e quem integra: visitantes anônimos (sem conta, majoritariamente em celular e desktop) acessam o catálogo; o catálogo integra exclusivamente com as rotas públicas (`/api/v1/public/{slug}/*`) do repo irmão `ong-api` (`../ong-api/openapi.yaml`). Não há integração com gateways de pagamento nem serviços externos de imagem/QR Code.
- Restrições: isolamento estrito entre ONGs (nenhum dado ou marca de uma ONG vaza para outra), LGPD (zero dado de adotante exposto no catálogo, ciência do aviso de privacidade e confirmação de 18+), acessibilidade WCAG 2.2 AA e LBI, entrega de MVP enxuto (catálogo na semana 7, Pix/demonstração na semana 9), custo baixo e manutenção por uma pessoa.

## 2. Partes do sistema

Inventário das partes do catálogo. Partes inexistentes neste repositório (como banco de dados, autenticação e jobs) são marcadas com `-` por viverem no `ong-api`.

| Parte                                  | Responsabilidade                                                                                                                                                                                                                  | Tecnologia                                                  | Dono / pasta                        | Depende de                                  | Dado sensível?                                                        |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------- | ------------------------------------------- | --------------------------------------------------------------------- |
| Rotas e layout por ONG (`/{slug}`)     | Resolver `{slug}`, carregar marca/tema dinâmico, metadados e páginas (`lista`, `animal`, `doar`, `privacidade`, `404`)                                                                                                            | Next.js App Router (Server Components), TypeScript          | `app/[slug]/`                       | Cliente da API, Tema/contraste, Componentes | não                                                                   |
| Componentes e design system            | Primitivos acessíveis (botão, campo, card, badge, alerta, skeleton, galeria, barra de progresso) seguindo tokens do `DESIGN.md`                                                                                                   | Tailwind CSS, shadcn/ui, Radix UI, Lucide                   | `components/ui/`, `components/`     | Tema/contraste                              | não                                                                   |
| Tema dinâmico e contraste white label  | Aplicar `ong.color` (fallback `#0F766E`) via CSS custom properties e derivar papéis de contraste (`on-accent`, hover, pressed, soft, border, focus, text) nos temas claro e escuro conforme ADR-0008                              | TypeScript puro (luminância relativa WCAG 2.1/2.2)          | `lib/theme/`                        | -                                           | não                                                                   |
| Cliente da API e validação de contrato | Consumir `/api/v1/public/{slug}/*`, validar respostas com Zod, mapear erros RFC 9457 (`Problem`) e usar tipos gerados de `openapi.yaml` (contrato em inglês — ADR-0004)                                                           | `fetch`, `openapi-typescript`, Zod                          | `lib/api/`, `lib/contracts/`        | `ong-api` (`http://localhost:8000`)         | sim (em trânsito no POST de interesse)                                |
| Fluxo de interesse (LGPD + WhatsApp)   | Formulário cliente com validação inline, confirmação 18+ (`is_adult`), ciência de `privacy_notice_version`, campo isca `website`, tratamento 422/429 e encaminhamento para `whatsapp_url` (ou confirmação sem link quando `null`) | React Client Component, Zod                                 | `components/interest/`              | Cliente da API                              | sim (nome e telefone enviados via POST, nunca persistidos no cliente) |
| Doação por Pix e campanhas             | Gerar QR Code SVG localmente a partir de `pix.payload`, copiar chave/código com feedback acessível e renderizar progresso das campanhas em BRL                                                                                    | Biblioteca local de QR Code (`qrcode`), `Intl.NumberFormat` | `components/donations/`, `lib/pix/` | Cliente da API                              | não (chave Pix da ONG é CNPJ ou aleatória)                            |
| API / backend                          | - (vive no repo `ong-api`)                                                                                                                                                                                                        | -                                                           | -                                   | -                                           | -                                                                     |
| Persistência (banco, arquivos)         | - (vive no repo `ong-api`; fotos servidas pelas URLs retornadas na API)                                                                                                                                                           | -                                                           | -                                   | -                                           | -                                                                     |
| Autenticação e permissões              | - (catálogo é 100% público e sem sessão/cookie; ver `ong-api`)                                                                                                                                                                    | -                                                           | -                                   | -                                           | -                                                                     |
| Jobs, filas e agendamentos             | - (expurgo LGPD e e-mails vivem no `ong-api`)                                                                                                                                                                                     | -                                                           | -                                   | -                                           | -                                                                     |
| Infra, build e observabilidade         | CI (typecheck, lint, Vitest, Playwright/axe), preview e deploy                                                                                                                                                                    | GitHub Actions, Vercel (produção a decidir em `ong-api` #8) | `.github/workflows/`, raiz          | -                                           | não                                                                   |

## 3. Diagrama

```mermaid
flowchart LR
  V[Visitante] --> R["Next.js App Router (/{slug})"]
  R --> T[Tema e contraste WCAG]
  R --> UI[Componentes e páginas]
  UI --> INT[Formulário de interesse]
  UI --> PIX[QR Code Pix local e campanhas]
  R --> API["Cliente da API + Zod"]
  INT -->|POST /interest| API
  API -->|HTTP JSON / RFC 9457| BACK["ong-api (/api/v1/public/{slug})"]
  INT -.->|whatsapp_url| WA[WhatsApp da ONG]
```

## 4. Fluxos principais

1. **Listagem de animais por ONG (US-06)**:
   - Visitante acessa `/{slug}`.
   - O layout server-side de `app/[slug]/layout.tsx` chama `GET /api/v1/public/{slug}` via cliente tipado + Zod. Se receber `404`, renderiza `notFound()`.
   - O layout calcula a cor de texto sobre `ong.cor` (`#000000` ou `#FFFFFF`) e injeta as variáveis CSS da marca (`--ong-accent`, `--ong-accent-foreground`, `--ong-accent-text`).
   - O mesmo layout passa nome, logo, `privacy_email` e `whatsapp` da ONG ao rodapé; e-mail e link do WhatsApp só aparecem quando a API devolve o valor.
   - A página `app/[slug]/page.tsx` busca `GET /api/v1/public/{slug}/animals` (primeira página de até 24 animais) e renderiza a grade; se houver `next_cursor`, o botão "Carregar mais" busca a próxima página no cliente preservando a ordem da API. Em `429`, exibe aviso de atenção (`Muitos acessos agora`) sem cair no erro genérico; em `5xx` ou falha de contrato, o `error.tsx` da rota mostra o aviso de erro com `"Tentar de novo"`.

2. **Ficha do animal e envio de interesse (US-06 e US-07)**:
   - Visitante acessa `/{slug}/animais/{id}`.
   - A página busca `GET /api/v1/public/{slug}/animals/{id}`. Se retornar `404` (animal não existe, foi adotado, voltou para análise ou pertence a outra ONG), exibe tela de não encontrado com link para `/{slug}`.
   - O botão "Quero adotar" leva à página própria `/{slug}/animais/{id}/interesse`, onde o visitante informa `nome`, `telefone`, confirma `maior_de_idade` e marca ciência do aviso de privacidade (com link para `/{slug}/privacidade`).
   - O componente envia `POST /api/v1/public/{slug}/animals/{id}/interest` com `{ nome, telefone, maior_de_idade: true, aviso_versao, site: "" }`.
   - Em `201` com `whatsapp_url`, exibe a confirmação com o botão "Abrir conversa no WhatsApp"; com `whatsapp_url: null`, confirma que a ONG vai falar pelo telefone informado, sem botão. Em `404`, informa que o animal não está mais disponível. Em `409` (ONG sem e-mail de privacidade), como em falha de rede ou `5xx`, mostra o erro de envio e mantém os dados. Em `422`, mostra erros de `Problem.errors` junto a cada campo e move o foco ao primeiro erro. Em `429`, exibe alerta orientando aguardar sem limpar o formulário.

3. **Aviso de privacidade por ONG (US-07 e LGPD)**:
   - Visitante acessa `/{slug}/privacidade`.
   - A página usa os dados de `GET /api/v1/public/{slug}` (`nome`, `email_privacidade`, `aviso_versao`) para exibir quem é a controladora (ONG), quem é a operadora (Plataforma de Adoção), finalidade, base legal (art. 7º, V), prazo de 12 meses sem nenhuma atualização do pedido, direitos do titular (art. 18) e canais de contato.

4. **Doação por Pix e campanhas (US-10 e US-11)**:
   - Visitante acessa `/{slug}/doar`.
   - A página usa os dados de `pix` de `GET /api/v1/public/{slug}` e busca `GET /api/v1/public/{slug}/campaigns`.
   - Quando `pix` não é nulo, gera o QR Code em SVG localmente a partir de `pix.copia_e_cola` e exibe chave + copia e cola com cópia acessível.
   - Renderiza as campanhas ativas com valores em centavos convertidos para BRL (`R$`) e progresso percentual (limitado visualmente a `0%–100%` na barra, mantendo o valor real arrecadado no texto quando superar a meta).
   - Se só a chamada de campanhas falhar (rede, 5xx ou resposta fora do contrato), o bloco de campanhas mostra o erro e o Pix continua na página.

## 5. Dados

- O catálogo não possui banco de dados próprio nem armazena dados pessoais em `localStorage`, `sessionStorage`, cookies ou parâmetros de URL.
- Entidades consumidas do `ong-api` (`../ong-api/openapi.yaml`, em inglês conforme ADR-0004):
  - `PublicOng`: `slug`, `name`, `color`, `logo_url`, `whatsapp`, `privacy_email`, `privacy_notice_version`, `pix` (`key`, `payload` | `null`).
  - `PublicAnimal`: `id`, `name`, `species`, `sex`, `size`, `approximate_age`, `story`, `neutered`, `vaccinated`, `special_needs`, `temperament`, `status`, `photos[]` (`id`, `url`, `thumbnail_url`, `alt`, `is_cover`). Note `additionalProperties: false` no contrato para reforçar que nenhum campo interno vaze.
  - `Campaign`: `id`, `title`, `description`, `goal_cents`, `raised_cents`, `active`.
  - `Problem` (RFC 9457): `type`, `title`, `status`, `detail`, `errors`.
- Cache e revalidação: leituras públicas do servidor usam `revalidate` de 60 segundos (`PUBLIC_REVALIDATE_SECONDS` em `lib/api/client.ts`), porque na Vercel o site inteiro sai por poucos IPs e o limite da API é por IP (ADR-0012). A ficha do animal fica sem cache (`no-store`), porque um 404 não sobrescreve a entrada antiga do cache; a lista e a ONG podem mostrar um animal adotado ou retirado do ar por até 60 segundos; o envio de interesse trata 404 e 409 sem afirmar indisponibilidade.

## 6. Segurança e privacidade

- Sem autenticação e sem cookies de sessão: as rotas `/api/v1/public/{slug}/*` são anônimas e nunca enviam `credentials: include`.
- Isolamento por ONG: toda chamada inclui `{slug}` no caminho e o catálogo nunca mistura ou pré-carrega dados de outro `slug`. Qualquer `404` da API é tratado de forma genérica sem sugerir existência em outra ONG.
- LGPD no cliente:
  - Nome e telefone do interessado existem apenas em memória durante o preenchimento e seguem no corpo JSON via `POST` (nunca em query string, URL ou `console.log`).
  - O formulário exige `maior_de_idade = true` e registro de ciência da versão vigente do aviso (`aviso_versao`), sem coletar data de nascimento.
  - Campo isca (`site`) oculto visualmente e fora da ordem de tabulação (`tabindex="-1"`, `aria-hidden="true"`) como camada auxiliar ao rate limit da API (5 envios / 10 min por IP).
- Segredos: variáveis de ambiente listadas em `.env.example`, nunca versionadas; `gitleaks` no pré-commit e CI.
- Segurança de renderização: React escapa strings por padrão; nunca usar `dangerouslySetInnerHTML` para campos vindos da API (`historia`, `descricao`, `nome`); URLs de `whatsapp_url` e `logo_url` são validadas quanto ao protocolo (`https:` ou `http:` em dev local) antes de renderizar.

## 7. Ambientes e deploy

- Ambientes:
  - Local: catálogo em `http://localhost:3001`, consumindo `ong-api` em `http://localhost:8000` (painel em `http://localhost:3000`).
  - Preview: build automático por PR na Vercel (quando publicado).
  - Produção: deploy na branch `main` (provedor e domínio definidos em `ong-api` #8 antes da semana 9; nenhuma conta ou publicação feita sem autorização).
- Rollback: promoção da versão anterior na plataforma de deploy (Vercel) ou revert do commit na `main`.

## 8. Qualidade e operação

- Estratégia de testes: [TESTING.md](TESTING.md).
- Observabilidade: logs estruturados sem dados pessoais em erros de servidor (Next.js Server Components / error boundaries) com código de status HTTP e rota sem PII; monitoramento de produção definido junto com `ong-api` #8.
- Requisitos não funcionais com meta:
  - Acessibilidade: 0 violações críticas/sérias no `@axe-core/playwright` (WCAG 2.2 AA e LBI) e navegação completa por teclado em todas as rotas.
  - Desempenho: LCP < 2,5 s, CLS < 0,1 e Lighthouse Performance >= 90 e Accessibility >= 95 em dispositivo móvel simulado.
  - Disponibilidade: degradação graciosa com estados de erro acionáveis quando a API estiver indisponível.

## 9. Riscos e dívida conhecida

| Risco                                                             | Impacto                                       | Mitigação                                                                                                                                                     |
| ----------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cor da ONG com baixo contraste contra branco (ex.: amarelo claro) | Texto ou botão ilegível, violando WCAG 2.2 AA | Calcular texto sobre a cor da ONG (`#000000` ou `#FFFFFF`) e nunca usar cor clara da ONG como texto sobre fundo claro (usar `#1C1917` como fallback de texto) |
| Divergência silenciosa entre catálogo e `ong-api/openapi.yaml`    | Quebra em produção ou campo faltando          | Gerar tipos com `openapi-typescript` e validar bordas com Zod + testes de contrato no CI                                                                      |
| Cache de página exibindo animal recém-adotado ou retirado do ar   | Visitante tenta adotar animal indisponível    | Revalidação curta ou `no-store` na página do animal e tratamento amigável de 404 no envio de interesse                                                        |
| Pop-up bloqueado ao abrir `whatsapp_url` após envio do interesse  | Visitante acha que o pedido falhou            | Mostrar tela de confirmação explícita com botão visível "Abrir conversa no WhatsApp" além do redirecionamento                                                 |
| Vazamento acidental de nome/telefone em log de erro ou URL        | Infração à LGPD                               | Nunca passar dados do formulário em query string; revisão e testes garantindo ausência de PII em logs e URLs                                                  |

## 10. Decisões (ADR)

| ADR                                                 | Decisão                                                                                    | Status                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------- |
| [0001](adr/0001-rotas-e-tema-por-slug.md)           | Rotas por `/{slug}` com tema dinâmico via CSS custom properties e contraste WCAG calculado | provisório, pendente de revisão (2026-12-08) |
| [0002](adr/0002-contrato-openapi-e-qr-pix-local.md) | Tipos gerados de `openapi.yaml` com validação Zod e QR Code Pix gerado localmente          | provisório, pendente de revisão (2026-12-08) |
