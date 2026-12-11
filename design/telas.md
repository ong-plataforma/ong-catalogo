# Inventário de telas — Plataforma de adoção: Catálogo

Fluxo e regras em [README.md](README.md). Conforme o plano provisório do MVP (`../ong-api/docs/plano-mvp.md`), todos os itens abaixo estão marcados como `provisório, pendente de revisão (2026-12-08)`.

| ID | Tela / fluxo | Rota | História (PRD) | Estados prototipados | Protótipo | Capturas (desktop / 390 px) | Status | Notas |
|---|---|---|---|---|---|---|---|---|
| B00 | Identidade visual: marca neutra **Plataforma de Adoção**, paleta base, regra de contraste da cor da ONG e ilustrações próprias (`DESIGN.md` §1 e `brand/`) | todas | todas | padrão (ONG escura `#0F766E` e ONG clara `#F59E0B`) | [brand/](brand/) | n/a | provisório, pendente de revisão (2026-12-08) | Base idêntica ao painel; sem marca de ONG real |
| T01 | Lista de animais da ONG | `/{slug}` | US-06 | padrão, vazio, carregando, erro | [prototypes/t01-lista-animais.html](prototypes/t01-lista-animais.html) | [desktop](screenshots/t01-lista-animais-desktop.png) · [390 px](screenshots/t01-lista-animais-390.png) | provisório, pendente de revisão (2026-12-08) | Exibe apenas publicados não adotados; paginação por `next_cursor`. Cartão (miniatura, texto alternativo salvo, dados e selo empilhados, 4 colunas no desktop) e cabeçalho conforme C-T01 e C-B01 (#32) |
| T02 | Página do animal | `/{slug}/animais/{id}` | US-06 | padrão, em tratamento, sem foto, carregando, erro (404) | [prototypes/t02-pagina-animal.html](prototypes/t02-pagina-animal.html) | [desktop](screenshots/t02-pagina-animal-desktop.png) · [390 px](screenshots/t02-pagina-animal-390.png) | provisório, pendente de revisão (2026-12-08) | Chamada para o formulário de interesse. Galeria em slide com até 10 fotos, cabeçalho, rodapé e 320 px implementados conforme C-T02, C-B01 e os quadros 320 do `ong-docs` (Figma, aprovados em 2026-12-09 e 2026-12-10). Ficha em coluna sem cartão, voltar na cor da ONG e miniaturas a partir da foto 2 (#32) |
| T03 | Formulário de interesse | `/{slug}/animais/{id}/interesse` | US-07 | padrão, enviando, sucesso, erro validação (422), limite (429) | [prototypes/t03-formulario-interesse.html](prototypes/t03-formulario-interesse.html) | [desktop](screenshots/t03-formulario-interesse-desktop.png) · [390 px](screenshots/t03-formulario-interesse-390.png) | provisório, pendente de revisão (2026-12-08) | Exige 18+, ciência de `aviso_versao` e campo isca `site` vazio; oferece o `whatsapp_url` ou, se nulo, confirma contato por telefone. Implementada conforme C-T03 do `ong-docs` (Figma, aprovada em 2026-12-09; confirmação sem WhatsApp em 2026-12-10) |
| T04 | Aviso de privacidade | `/{slug}/privacidade` | US-07 | padrão, carregando, erro (404) | [prototypes/t04-aviso-privacidade.html](prototypes/t04-aviso-privacidade.html) | [desktop](screenshots/t04-aviso-privacidade-desktop.png) · [390 px](screenshots/t04-aviso-privacidade-390.png) | provisório, pendente de revisão (2026-12-08) | Nomeia ONG controladora, plataforma operadora, prazo de 12 meses e `email_privacidade` |
| T05 | Doação por Pix e campanhas | `/{slug}/doar` | US-10, US-11 | padrão, sem campanhas, sem chave Pix, carregando, erro | [prototypes/t05-doacao-pix.html](prototypes/t05-doacao-pix.html) | [desktop](screenshots/t05-doacao-pix-desktop.png) · [390 px](screenshots/t05-doacao-pix-390.png) | provisório, pendente de revisão (2026-12-08) | QR Code gerado localmente a partir de `pix.copia_e_cola`; progresso em BRL. Implementada conforme C05 do `ong-docs` (Figma): duas colunas a partir de `1024 px`, Pix em três cartões (#34) |

Estados cobertos por tela: padrão, vazio, carregando e erro (além de variações relevantes como `em tratamento`, `sem foto`, `sucesso`, `422` e `429`).

## Fluxos navegáveis

| Fluxo | Telas | Entrada | Status |
|---|---|---|---|
| Descoberta, ficha, interesse e privacidade | T01 -> T02 -> T03 <-> T04 | [prototypes/t01-lista-animais.html](prototypes/t01-lista-animais.html) | provisório, pendente de revisão (2026-12-08) |
| Doação direta por Pix e campanhas | T01 -> T05 | [prototypes/t05-doacao-pix.html](prototypes/t05-doacao-pix.html) | provisório, pendente de revisão (2026-12-08) |
