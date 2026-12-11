# PRD — Plataforma de adoção: Catálogo

Status: provisório, pendente de revisão (2026-12-08).

Catálogo público white label em Next.js, um por ONG (`/{slug}`), consumindo as rotas públicas do `ong-api`.

## Problem Statement
Quem quer adotar um animal ou apoiar financeiramente uma ONG depende de postagens dispersas em redes sociais e conversas soltas, sem uma lista atualizada dos animais disponíveis nem um caminho seguro e direto para iniciar o contato ou doar por Pix.

## Solution
Um catálogo público com a identidade de cada ONG (nome, logo e cor), que exibe apenas os animais publicados e não adotados daquela instituição, oferece um formulário de interesse com confirmação de maioridade e ciência do aviso de privacidade levando ao WhatsApp da ONG, e disponibiliza uma página de doação por Pix (QR Code gerado localmente e copia e cola) com o progresso das campanhas ativas.

## User Stories
As histórias abaixo refletem o lado público das histórias da plataforma (`../ong-api/docs/PRD.md`: US-06, US-07, US-10 e US-11). Cada critério de aceite vira teste em [TESTING.md](TESTING.md). Todas as telas estão inventariadas em [../design/telas.md](../design/telas.md).

| ID | História | Critério de aceite (dado / quando / então) |
|---|---|---|
| US-06 | Como visitante, quero ver os animais publicados de uma ONG com a marca dela, para escolher um animal para adoção | Dado uma ONG cadastrada com nome, logo, cor e animais publicados não adotados, quando acesso `/{slug}`, então vejo a marca da ONG com contraste legível e apenas os animais publicados e não adotados dela (mais recentes primeiro, paginados por cursor); ao abrir `/{slug}/animais/{id}`, vejo até 10 fotos em slide (capa primeiro, texto alternativo salvo pela ONG ou o nome do animal), características e história; todas as telas têm rodapé com logo, nome e e-mail da ONG e links para animais, doação, WhatsApp (quando houver) e aviso de privacidade; qualquer `slug` ou `id` inexistente ou de outra ONG exibe estado de não encontrado (404) sem revelar dados de terceiros. |
| US-07 | Como visitante, quero demonstrar interesse em um animal com transparência sobre meus dados, para falar com a ONG pelo WhatsApp | Dado a página de um animal em `/{slug}/animais/{id}`, quando aciono "Quero adotar" e, em `/{slug}/animais/{id}/interesse`, preencho nome e telefone, marco que tenho 18 anos ou mais e declaro ciência do aviso de privacidade (`/{slug}/privacidade`), então o catálogo envia o pedido para `POST /api/v1/public/{slug}/animals/{id}/interest` (incluindo `aviso_versao` e campo isca vazio), confirma o registro e oferece o link `whatsapp_url` devolvido pela API (quando `null`, informa que a ONG vai falar pelo telefone informado, sem botão); o aviso de privacidade informa que o pedido é apagado após 12 meses sem atualização; erros 422 aparecem por campo e erro 429 orienta aguardar; nenhum dado de interessado aparece em páginas públicas, URLs ou logs. |
| US-10 | Como visitante, quero visualizar o QR Code e a chave Pix da ONG, para fazer uma doação direta sem intermediários | Dado uma ONG com chave Pix configurada (`pix.chave` e `pix.copia_e_cola`), quando acesso `/{slug}/doar`, então vejo a explicação de que a doação vai direto para a ONG, o QR Code gerado localmente a partir de `pix.copia_e_cola`, a chave Pix e o código copia e cola com botão de cópia e confirmação acessível; se a ONG ainda não tiver chave Pix cadastrada, vejo estado vazio claro sem quebrar a página. |
| US-11 | Como visitante, quero acompanhar as campanhas de arrecadação ativas da ONG, para entender a meta e o valor já arrecadado | Dado uma ONG com campanhas ativas em `GET /api/v1/public/{slug}/campaigns`, quando acesso `/{slug}/doar`, então vejo cada campanha ativa com título, descrição, valor arrecadado, meta em reais (BRL) e barra de progresso acessível na cor da ONG; se não houver campanhas ativas, vejo estado vazio informativo sem ocultar a área de Pix; se só a busca de campanhas falhar, o erro aparece no bloco de campanhas e o Pix continua visível. |

## Implementation Decisions
- Plataforma e stack: Next.js (App Router), TypeScript, Tailwind CSS e shadcn/ui, consumindo exclusivamente os endpoints públicos (`/api/v1/public/{slug}/*`) do `ong-api`.
- Contrato da API: tipos gerados a partir de `../ong-api/openapi.yaml` com `openapi-typescript`, validados em runtime com Zod nas bordas.
- Rotas do MVP: `/{slug}`, `/{slug}/animais/{id}`, `/{slug}/doar` e `/{slug}/privacidade` (porta local `3001`, API em `http://localhost:8000`).
- QR Code Pix gerado no catálogo a partir de `pix.copia_e_cola` devolvido pela API; a plataforma não recebe, intermedia nem registra doadores.
- Partes do sistema e fluxos: ver [ARCHITECTURE.md](ARCHITECTURE.md).
- Histórico de decisões de produto: ver [decisoes.md](decisoes.md).

## Design Decisions
- Design system: [../DESIGN.md](../DESIGN.md). Inventário e protótipos: [../design/telas.md](../design/telas.md).
- Plataforma e responsividade: web responsivo mobile-first (testado a partir de `320px` até desktop `1280px+`), pensado para visitantes que chegam principalmente por links compartilhados no celular (WhatsApp e redes sociais).
- Tema: somente modo claro no MVP, com base neutra (`#FAFAF9` / `#FFFFFF` / `#1C1917`) idêntica à do painel e destaque dinâmico pela cor de cada ONG (`ong.cor`, padrão `#0F766E`). O texto sobre a cor da ONG alterna automaticamente entre `#000000` e `#FFFFFF` pelo maior contraste WCAG 2.2 AA.
- Idioma: português brasileiro (`pt-BR`), tom acolhedor, direto e transparente; sem jargão técnico para o visitante.
- Acessibilidade: WCAG 2.2 AA e LBI (Lei Brasileira de Inclusão, art. 63) desde os protótipos.

## Testing Decisions
- Estratégia e matriz por parte: [TESTING.md](TESTING.md).
- O que torna um bom teste aqui: exercitar contratos reais da OpenAPI via MSW, validar isolamento visual e de dados entre duas ONGs com marcas distintas, garantir que o formulário de interesse nunca envia sem maioridade/ciência nem vaza telefone em URL/log, verificar geração de QR Code a partir de `pix.copia_e_cola` e rodar `@axe-core/playwright` em todas as telas e estados.
- Módulos com cobertura mais pesada: cliente da API com Zod (`lib/api`), cálculo de contraste WCAG para a cor da ONG (`lib/theme`), formulário de interesse e tratamento de erros 422/429 (`components/interest-form`), gerador de QR Code e formatação de moeda (`lib/pix`, `lib/format`).

## Out of Scope
- Domínio próprio por ONG (`ong.org.br`).
- Filtros de busca (espécie, porte, idade) e busca textual na lista de animais.
- Página dedicada compartilhável com Open Graph customizado por animal além dos metadados básicos.
- Conta de visitante, favoritos, acompanhamento de pedido pelo adotante ou qualquer funcionalidade administrativa (que pertence ao `ong-painel`).
- Intermediação de pagamento, recibo de doação ou cadastro de doadores.
- Tema escuro (dark mode) e internacionalização fora de `pt-BR`.

## Further Notes
- Piloto planejado: Adote um Vira Lata (após autorização formal; demonstrações e protótipos usam apenas ONGs fictícias).
- Marcos do plano: semana 7 (catálogo por marca com lista, animal e interesse), semana 9 (Pix, campanhas e demonstração com duas ONGs isoladas).
