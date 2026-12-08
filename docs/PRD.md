# PRD — Plataforma de adoção: Catálogo

Catálogo público white label em Next.js, um por ONG. Piloto: Adote um Vira Lata.

## Problem Statement
Quem quer adotar depende de conversas e postagens dispersas para conhecer os animais de uma ONG.

## Solution
Um catálogo com a marca de cada ONG, que mostra só os animais aprovados dela, com interesse por WhatsApp e doação por Pix.

## User Stories
Cada história tem critério de aceite, que vira teste (ver [TESTING.md](TESTING.md), seção Rastreabilidade).
Se a história envolve tela, ela aparece em [../design/telas.md](../design/telas.md).

| ID | História | Critério de aceite (dado / quando / então) |
|---|---|---|
| US-01 | Como <papel>, quero <ação>, para <benefício> | Dado <contexto>, quando <ação>, então <resultado> |

## Implementation Decisions
- Plataforma e stack: Next.js, TypeScript, API do `ong-painel`
- Partes do sistema: ver [ARCHITECTURE.md](ARCHITECTURE.md).
- Decisões técnicas e de produto: ver [decisoes.md](decisoes.md).

## Design Decisions
- Design system: [../DESIGN.md](../DESIGN.md). Telas e aprovação: [../design/telas.md](../design/telas.md).
- <PREENCHER: decisões de experiência: plataforma, tema claro/escuro, idiomas>

## Testing Decisions
- Estratégia e matriz por parte: [TESTING.md](TESTING.md).
- <PREENCHER: o que torna um bom teste aqui, módulos que merecem teste mais pesado>

## Out of Scope
- Domínio próprio, filtros, página compartilhável e qualquer gestão interna (repo `ong-painel`).

## Further Notes
- Marcos: semana 7 (catálogo por marca), semana 9 (demonstração publicada).
