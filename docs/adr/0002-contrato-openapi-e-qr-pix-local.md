# ADR 0002 — Contrato gerado de `openapi.yaml`, validação Zod e QR Code Pix local

- Status: provisório, pendente de revisão (2026-12-08)
- Data: 2026-12-08

## Contexto
O catálogo consome exclusivamente as rotas públicas do repo irmão `ong-api`, cujo contrato formal vive em `../ong-api/openapi.yaml`. Para doações, a API devolve `pix.chave` e `pix.copia_e_cola` (payload EMV com CRC16), mas não devolve imagem de QR Code. O catálogo não deve depender de serviços externos de terceiros para renderizar o QR Code nem aceitar dados da API sem validação.

## Decisão
1. Os tipos TypeScript das rotas públicas são gerados a partir de `../ong-api/openapi.yaml` com `openapi-typescript`, e as respostas da API são validadas em runtime com schemas Zod em `lib/contracts/`.
2. O QR Code Pix é gerado localmente no catálogo (em SVG) a partir da string `pix.copia_e_cola`, usando biblioteca local (`qrcode`), sem chamadas a APIs externas.

## Alternativas consideradas
- **Tipar manualmente as respostas da API**: mais rápido no primeiro dia, mas facilita divergência silenciosa quando `openapi.yaml` muda.
- **Gerar a imagem do QR Code na API (`ong-api`)**: acopla apresentação visual ao backend e aumenta payload HTTP; gerar SVG no front é determinístico, nítido em qualquer DPI e mantém a API focada em dados.
- **Usar serviço externo de imagem de QR Code**: introduz dependência de rede, risco de indisponibilidade e risco de segurança/fraude sobre o payload de doação.

## Consequências
- Positivas: contrato sincronizado com o backend, falha explícita nas bordas se a API divergir e QR Code vetorial instantâneo, offline-safe e auditável em teste unitário.
- Negativas e riscos: exige rodar `yarn api:types` ao atualizar `openapi.yaml` e manter schemas Zod alinhados.
- Impacto em testes e design: testes unitários verificam que o SVG do QR Code codifica exatamente `pix.copia_e_cola`, e testes de integração com MSW validam o comportamento para respostas válidas e erros RFC 9457.
