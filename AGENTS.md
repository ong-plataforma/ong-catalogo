# Plataforma de adoção: Catálogo

Contexto do projeto para a CLI de IA. Regras globais em `~/.claude/CLAUDE.md` valem; aqui só o específico do repo. `CLAUDE.md` e `GEMINI.md` são symlinks para este arquivo.

## O que é
Catálogo público white label (um por ONG) em Next.js, consumindo a API pública do repo irmão `ong-api`.
Perfil: front · Stack: Next.js (App Router, TypeScript, Tailwind, shadcn/ui) (ver `.projeto.yml`).

## Documentação (ler antes de mexer)
- [docs/PRD.md](docs/PRD.md): problema, histórias (US-06, US-07, US-10, US-11) e critérios de aceite
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): partes do sistema, rotas, dados, segurança e ADRs em [docs/adr/](docs/adr/)
- [docs/TESTING.md](docs/TESTING.md): estratégia de testes por parte, comandos e rastreabilidade
- [docs/BACKLOG.md](docs/BACKLOG.md): épicos e issues do MVP
- [DESIGN.md](DESIGN.md): design system (identidade neutra + cor da ONG, tokens, componentes, acessibilidade)
- [design/telas.md](design/telas.md): inventário de telas, protótipos e status de revisão

## Regras de fluxo
- Mudança de comportamento atualiza `docs/PRD.md`, `docs/ARCHITECTURE.md` e `docs/TESTING.md` no mesmo PR.
- Teste no nível certo conforme [docs/TESTING.md](docs/TESTING.md); bug corrigido ganha teste de regressão.
- Estratégia de testes, arquitetura, design system e protótipos estão marcados como `provisório, pendente de revisão (2026-12-08)` conforme o plano do MVP (`ong-api/docs/plano-mvp.md`); nunca alterar esse status sem confirmação explícita do Lucas.
- Componente ou token novo entra no [DESIGN.md](DESIGN.md) antes ou junto da tela, cobrindo todos os estados (padrão, foco, desabilitado, carregando, erro, vazio).
- A API é consumida por contrato (`../ong-api/openapi.yaml`): tipos gerados via `openapi-typescript` e validação em runtime com Zod nas bordas; nada de dado da API sem validar.

## Comandos
- Instalar: `yarn install`
- Dev: `yarn dev` (porta `3001`, regra global para o site/catálogo; painel na `3000`, API na `8000`)
- Build: `yarn build`
- Gerar tipos da API: `yarn api:types`
- Testes: `yarn test` · E2E e acessibilidade: `yarn test:e2e`
- Lint e typecheck: `yarn lint && yarn typecheck`

## Convenções
- Next.js App Router + TypeScript + Tailwind + shadcn/ui; `yarn`, nunca `npm`, `pnpm` ou `npx`; lockfiles (`yarn.lock`, `package-lock.json`) fora do git.
- Server Components por padrão; `"use client"` apenas para estado local, interações (galeria, formulário de interesse, cópia de Pix, geração/interação de QR Code) ou APIs de browser.
- Sem `any`; tipar props e retornos; validar respostas externas e payloads de formulário com Zod nas bordas.
- Estrutura: `app/`, `components/` (`components/ui/` para primitivos shadcn/ui adaptados aos tokens), `lib/` (cliente da API, contratos Zod, contraste WCAG, gerador de QR Code), `tests/` (Vitest) e `e2e/` (Playwright + `@axe-core/playwright`).
- Rotas públicas obrigatórias: `/{slug}`, `/{slug}/animais/{id}`, `/{slug}/doar`, `/{slug}/privacidade`.
- Tema white label por ONG: a cor da ONG (`ong.cor`, padrão `#0F766E`) é aplicada por CSS custom property no layout de `/{slug}`; o texto sobre a cor da ONG é calculado em runtime para `#000000` ou `#FFFFFF` (o de maior contraste WCAG).
- O QR Code Pix é gerado localmente no catálogo a partir de `pix.copia_e_cola` devolvido pela API; nenhum dado de pagamento passa por serviço externo.
- Nenhum dado de adotante ou interessado é renderizado, armazenado em URL ou registrado em log pelo catálogo.
- UI nova passa por `/impeccable` e por auditoria `@axe-core/playwright` (WCAG 2.2 AA e LBI) antes do deploy.
- Next.js 16 mantém um bloco `<!-- BEGIN:nextjs-agent-rules -->` auto-gerado no `AGENTS.md`: preservar os marcadores quando o Next.js for inicializado.

## Notas do projeto
- Brief do projeto: [docs/brief.md](docs/brief.md).
- Decisões registradas: [docs/decisoes.md](docs/decisoes.md).
- Contrato da API: `../ong-api/openapi.yaml` e `../ong-api/docs/API.md`.
- Visitantes navegam sem conta; identificam-se apenas no formulário de interesse (nome, telefone, confirmação de 18+ e ciência do aviso de privacidade).
- Somente animais publicados e não adotados da ONG do `{slug}` aparecem no catálogo; qualquer recurso inexistente ou de outra ONG devolve 404.
