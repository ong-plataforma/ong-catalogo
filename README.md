# Plataforma de adoção: Catálogo

Catálogo público white label em Next.js (um por ONG, isolado por `/{slug}`), consumindo as rotas públicas do repo irmão `ong-api`.

Status dos documentos de fundação: provisório, pendente de revisão (2026-12-08).

## Documentação
| Documento | Para quê |
|---|---|
| [docs/PRD.md](docs/PRD.md) | Problema, solução, histórias (US-06, US-07, US-10, US-11) e critérios de aceite |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Partes do sistema, rotas, segurança, LGPD e deploy |
| [docs/TESTING.md](docs/TESTING.md) | Estratégia de testes por parte, comandos e rastreabilidade |
| [docs/BACKLOG.md](docs/BACKLOG.md) | Épicos e issues do MVP |
| [docs/adr/](docs/adr/) | Decisões de arquitetura |
| [DESIGN.md](DESIGN.md) | Design system (tokens, marca neutra, cor da ONG, componentes) |
| [design/telas.md](design/telas.md) | Inventário de telas, protótipos HTML e capturas |

Perfil: front · Stack: Next.js (App Router, TypeScript, Tailwind, shadcn/ui)

## Requisitos
- Node.js 20 LTS ou superior (recomendado 20.x / 22.x / 24.x; CI usa Node 20)
- Yarn 1.22+ (`yarn` clássico; nunca usar `npm`, `pnpm` ou `npx`, e não versionar lockfiles)
- `ong-api` em execução em `http://localhost:8000` para desenvolvimento integrado
- `gitleaks` e `lefthook` instalados localmente para hooks de pré-commit

## Começando
```bash
yarn install
cp .env.example .env   # preencher valores; nunca commitar .env
yarn dev               # sobe o catálogo em http://localhost:3001
```

Rotas disponíveis por ONG (`{slug}`):
- `http://localhost:3001/{slug}` — lista de animais publicados
- `http://localhost:3001/{slug}/animais/{id}` — ficha do animal
- `http://localhost:3001/{slug}/animais/{id}/interesse` — formulário de interesse
- `http://localhost:3001/{slug}/doar` — doação por Pix (QR Code local + copia e cola) e campanhas ativas
- `http://localhost:3001/{slug}/privacidade` — aviso de privacidade da ONG

## Testes e checagens
```bash
yarn lint && yarn typecheck   # análise estática
yarn test                     # Vitest (unitário, componente e integração com MSW)
yarn test:e2e                 # Playwright + @axe-core/playwright (E2E, visual e a11y)
```
Detalhes da suíte e da matriz por parte em [docs/TESTING.md](docs/TESTING.md).

## Contribuindo
- Todo trabalho começa em uma issue; branch criada a partir de `main` no padrão `N-slug`.
- Commits e título de PR em Conventional Commits (`tipo(escopo): resumo`) com corpo explicando o porquê, sem rodapés de atribuição.
- PR vincula a issue com `Closes #N` e só segue após CI verde.
- Alterações de UI seguem o [DESIGN.md](DESIGN.md) e o inventário em [design/telas.md](design/telas.md).

## Licença
Código proprietário. Todos os direitos reservados.
