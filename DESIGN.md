# Plataforma de adoção: Catálogo — DESIGN.md

Design system do catálogo público. É a fonte única de identidade visual e de padrões de interface do `ong-catalogo`, compartilhando a base neutra com o `ong-painel` para que a marca de cada ONG seja o destaque. Regras globais em `~/.claude/CLAUDE.md` valem; aqui só o que é deste repo.

Regra de fluxo: toda tela segue os tokens e componentes documentados aqui e é inventariada em [design/telas.md](design/telas.md). Mudança em token ou componente atualiza este arquivo no mesmo PR.

Status do design system: provisório, pendente de revisão (2026-12-08).

## 1. Brand
- Produto: **Plataforma de Adoção** (módulo Catálogo) — vitrine pública white label para ONGs de proteção animal divulgarem animais disponíveis para adoção e receberem doações diretas via Pix.
- Público: pessoas interessadas em adotar ou doar, acessando majoritariamente pelo celular (links vindos de Instagram e WhatsApp) em momentos casuais e emocionais, além de visitantes em desktop pesquisando com calma. Uso ocasional, sem login e sem curva de aprendizado.
- Personalidade: acolhedor, transparente, direto, confiável e discreto (a plataforma recua para dar protagonismo à ONG e aos animais).
- Conceito visual: **moldura editorial neutra com sotaque da ONG**. A interface usa papel mineral quase branco (`#FAFAF9`), cartões brancos nítidos (`#FFFFFF`) e tipografia `Geist Sans` limpa em carvão (`#1C1917`), deixando as fotos dos animais e a cor escolhida pela ONG (`--ong-accent`, padrão `#0F766E`) conduzirem o olhar sem poluição visual.
- Referências que norteiam:
  - Petfinder / Adopt-a-Pet (clareza imediata na foto, porte, sexo e chamada de adoção sem ruído).
  - Linear / Vercel / Stripe Docs (disciplina tipográfica com Geist, bordas sutis, estados vazios e de erro cristalinos).
  - GOV.BR / padrões de clareza cívica (formulários transparentes, avisos de privacidade legíveis em linguagem simples).
- Anti-referências:
  - Sites de petshop saturados com patinhas decorativas repetidas, banners piscantes ou excesso de badges coloridas.
  - Templates SaaS genéricos com degradês arco-íris, cartões dentro de cartões, glassmorphism ou micro-rótulos em caixa alta acima de cada bloco.
  - Qualquer tela que pareça um marketplace único misturando animais de várias ONGs.
- Logo / ícone: arquivos mestre da marca neutra **Plataforma de Adoção** em [design/brand/](design/brand/) (`logo-mark.svg`, `logo-horizontal.svg`, `logo-mono-light.svg`, `ong-fallback-avatar.svg`) e regras detalhadas em [design/brand/README.md](design/brand/README.md).
  - Precedência white label: o cabeçalho do catálogo exibe **sempre** o logo (ou monograma/fallback) e o nome da ONG (`ong.nome`). A marca **Plataforma de Adoção** aparece de forma discreta apenas no rodapé e no aviso de privacidade (como operadora).
  - Área livre mínima do símbolo: `0,5x` a altura da marca em todos os lados. Tamanho mínimo: `20 px` para o símbolo isolado e `120 px` de largura para a assinatura horizontal. Fundos permitidos: `#FAFAF9`, `#FFFFFF` (versão escura `#1C1917`) e `#1C1917` (versão clara `#FFFFFF`).

## 2. Princípios de design
1. **A ONG e o animal são protagonistas**: a interface da plataforma é neutra e contida; a foto do animal e a identidade da ONG lideram cada tela.
2. **Contraste garantido, qualquer que seja a cor da ONG**: nunca confiar que a cor cadastrada no painel é escura ou clara; calcular o texto sobre a cor da ONG (`#000000` ou `#FFFFFF`) e nunca usar cor clara da ONG como texto solto sobre fundo claro.
3. **Transparência radical (LGPD e doação)**: antes de enviar nome/telefone ou fazer um Pix, o visitante sabe exatamente para onde o dado ou o dinheiro vai, sem letras miúdas nem truques.
4. **Mobile primeiro, sem atrito**: quem abre o link no WhatsApp precisa ver o animal, ler a história e iniciar o interesse ou copiar o Pix com o polegar, sem zoom e sem rolagem horizontal a partir de `320 px`.
5. **Nunca esconder erro nem estado vazio**: carregamento, lista vazia, 404 e limite de envio (429) explicam o que aconteceu em português claro e oferecem o próximo passo.

## 3. Tokens

Tokens vivem em código em `app/globals.css` (CSS custom properties consumidas pelo Tailwind CSS e pelos primitivos shadcn/ui em `components/ui/`). Este arquivo documenta o contrato visual; componentes nunca usam valores literais fora dos tokens.

### 3.1 Cor
Camada semântica nos temas claro e escuro (segue a preferência do sistema via `@media (prefers-color-scheme: dark)`), alinhada ao Figma aprovado (`ong-docs/docs/design-system.md`, ADR-0001 e ADR-0008). A cor da ONG entra em `--ong-accent` no elemento raiz de `/{slug}` (`.ong-theme`), derivando automaticamente os tokens de contraste para ambos os temas.

| Token semântico | Claro | Escuro | Uso |
|---|---|---|---|
| `--background` | `#FAFAFA` | `#0A0A0A` | Fundo geral da página |
| `--surface` | `#FFFFFF` | `#111111` | Cartões, cabeçalho, rodapé, blocos de conteúdo |
| `--surface-raised` | `#FFFFFF` | `#1A1A1A` | Modais, galerias ampliadas, popovers |
| `--surface-subtle` | `#F4F4F5` | `#1A1A1A` | Fundo de placeholders, skeletons, bloco monospace de código Pix |
| `--foreground` | `#0A0A0A` | `#FAFAFA` | Texto principal, títulos e ícones ativos |
| `--muted` | `#52525B` | `#A1A1AA` | Texto secundário, metadados, legendas |
| `--border` | `#E4E4E7` | `#27272A` | Divisórias sutis e contornos de cartões |
| `--border-input` | `#71717A` | `#71717A` | Borda padrão de campos de formulário (>= 3:1 nos dois temas). Checkboxes usam `--ong-accent` (borda e fundo marcado) |
| `--primary` | `#18181B` | `#FAFAFA` | Ação primária neutra e foco estrutural |
| `--primary-hover` | `#4B4B4D` | `#C3C3C3` | Hover do primário neutro |
| `--primary-foreground` | `#FFFFFF` | `#0A0A0A` | Texto sobre `--primary` |
| `--ong-accent` | `ong.color` (padrão `#0F766E`) | `ong.color` (padrão `#0F766E`) | Cor-base da ONG (nunca alterada — ADR-0008) |
| `--ong-accent-hover` | Derivado em runtime (12%) | Derivado em runtime (12%) | Hover de botões `--ong-accent` (>= 4,5:1 com `--ong-accent-foreground`) |
| `--ong-accent-pressed` | Derivado em runtime (22%) | Derivado em runtime (22%) | Estado pressionado de botões `--ong-accent` (>= 4,5:1) |
| `--ong-accent-foreground` | `#FFFFFF`, `#0A0A0A` ou `#000000` | `#FFFFFF`, `#0A0A0A` ou `#000000` | Texto e ícones sobre `--ong-accent` (maior contraste WCAG) |
| `--ong-accent-soft` | 12% base + 88% surface | 18% base + 82% surface | Fundo suave derivado da cor da ONG |
| `--ong-accent-border` | Derivado (>= 3:1 sobre surface) | Derivado (>= 3:1 sobre surface) | Borda de destaque da ONG |
| `--ong-accent-text` | Derivado (>= 4,5:1 sobre page, surface e soft) | Derivado (>= 4,5:1 sobre page, surface e soft) | Links e destaques tipográficos na cor da ONG |
| `--success` / `-surface` | `#15803D` / `#F0FDF4` | `#4ADE80` / `#052E16` | Confirmação (interesse enviado, Pix copiado, animal disponível) |
| `--warning` / `-surface` | `#A16207` / `#FEFCE8` | `#FACC15` / `#422006` | Atenção (animal "Em tratamento", limite 429) |
| `--danger` / `-surface` | `#B91C1C` / `#FEF2F2` | `#F87171` / `#450A0A` | Erro de validação, falha de carregamento |
| `--info` / `-surface` | `#1D4ED8` / `#EFF6FF` | `#60A5FA` / `#172554` | Informação neutra |
| `--focus-ring` | Derivado da ONG (>= 3:1) ou `#18181B` | Derivado da ONG (>= 3:1) ou `#FAFAFA` | Anel de foco de teclado (`2px solid` com `2px` de deslocamento) |
| `--disabled-bg` / `-fg` | `#F4F4F5` / `#52525B` | `#1A1A1A` / `#A1A1AA` | Controle desabilitado |

- **Dark mode**: suportado automaticamente via `@media (prefers-color-scheme: dark)` e `color-scheme: light dark`, sem alternador manual (conforme desenho aprovado).
- **Contraste (WCAG 2.2 AA e LBI)**:
  - Texto normal >= 4,5:1; texto grande (>= 24 px ou >= 18,66 px negrito) e elementos de UI/bordas de campos >= 3:1 nos dois temas.
  - Regra da cor da ONG (ADR-0008): a cor-base `ong.color` nunca é alterada; `on-accent` escolhe `#FFFFFF` ou `#0A0A0A` pelo maior contraste e cai em `#000000` quando nenhum chega a 4,5:1; `accent-hover`, `accent-pressed`, `accent-soft`, `accent-border`, `focus-ring` e `accent-text` são derivados em runtime para cada tema (`lib/theme/contrast.ts`).
  - Cor nunca é o único sinal de estado: sempre acompanhar de texto explícito e ícone (ex.: "Disponível", "Em tratamento", ícone de alerta em erros).
- **Dados/gráficos**: N/A no MVP (apenas barra de progresso linear em campanhas usando `--ong-accent` sobre trilha `--border`).

### 3.2 Tipografia
- Display/heading: **Geist Sans** · Corpo: **Geist Sans** · Mono: **Geist Mono** (para chave Pix, código copia e cola e versão do aviso).
- Carregamento: `next/font/google` (`Geist` e `Geist_Mono`) com `display: swap` e fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` (e `ui-monospace, SFMono-Regular, Menlo, monospace` para mono). Nos protótipos HTML estáticos, carregamento via Google Fonts com fallback de sistema idêntico.

| Estilo | Tamanho / linha | Peso | Tracking | Uso |
|---|---|---|---|---|
| `display` | `clamp(1.75rem, 3vw, 2.25rem)` (28–36 px) / `1.15` | `600` | `-0.025em` | Nome da ONG no cabeçalho de destaque ou nome do animal na ficha |
| `h1` | `clamp(1.5rem, 2.5vw, 1.875rem)` (24–30 px) / `1.2` | `600` | `-0.02em` | Título principal de página (`Animais para adoção`, `Apoie com Pix`, `Aviso de privacidade`) |
| `h2` | `1.25rem` (20 px) / `1.3` | `600` | `-0.015em` | Título de seção (`Sobre o animal`, `Campanhas ativas`) |
| `h3` | `1.0625rem` (17 px) / `1.35` | `600` | `-0.01em` | Nome do animal no card, título de campanha |
| `body` | `1rem` (16 px) / `1.6` | `400` | `0` | Texto corrido, história do animal, aviso de privacidade |
| `body-sm` | `0.875rem` (14 px) / `1.5` | `400` / `500` | `0` | Metadados do animal, rótulos de formulário, mensagens de ajuda e erro |
| `caption` | `0.8125rem` (13 px) / `1.4` | `500` | `0` | Badges de status, legendas de foto, rodapé (evitar texto < 13 px) |
| `code` | `0.875rem` (14 px) / `1.5` | `400` | `0` | Chave Pix, payload copia e cola (com `word-break: break-all`), `aviso_versao` |

- Medida de linha: limitar texto corrido (história do animal, aviso de privacidade, descrições) a `65ch–72ch`.
- Quebra equilibrada: `text-wrap: balance` em `h1–h3` e `text-wrap: pretty` em parágrafos longos (regra global em ` base`; a história da ficha do animal usa `[text-wrap:wrap]` para ocupar a largura do container em 320 px).
- Números de valores financeiros (`R$`) e contagens usam `font-variant-numeric: tabular-nums`.

### 3.3 Espaçamento e layout
- Grid base: **4 px**. Escala fechada: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64` px. Nenhum número mágico fora da escala.
- Container máximo: `1120 px` (`70rem`) para catálogo e doações; `760 px` (`47.5rem`) para leitura contínua (aviso de privacidade). Padding horizontal: `16 px` no mobile (`390 px`), `24 px` no tablet e `32 px` no desktop.
- Grade de animais: `1` coluna em `< 640 px`, `2` colunas em `640–1023 px`, `4` colunas em `>= 1024 px`; gutter `16 px`.
- Breakpoints (mobile-first): `sm: 640 px`, `md: 768 px`, `lg: 1024 px`, `xl: 1280 px`.
- Densidade: confortável. Alvo mínimo de clique/toque: `44 x 44 px` para todo botão, link de navegação, miniatura de galeria e área clicável de checkbox.

### 3.4 Forma e elevação
- Raio: `sm: 6 px` (badges e tags), `md: 8 px` (inputs e botões compactos), `lg / padrão: 12 px` (cartões, botões principais, painéis, alertas, fotos), `full: 9999 px` (avatar da ONG, pílula de status).
- Borda: `1 px solid var(--border)` para estrutura; `1 px solid var(--border-input)` para controles de formulário (`2 px` no foco).
- Sombra/elevação (sutil, nunca pesada):
  - Nível 0 (`none`): fundo e divisórias planas.
  - Nível 1 (`0 1px 2px rgba(28, 25, 23, 0.05)`): cartões interativos em repouso.
  - Nível 2 (`0 4px 12px rgba(28, 25, 23, 0.08)`): hover de card de animal e barra fixa no scroll.
  - Nível 3 (`0 12px 28px rgba(28, 25, 23, 0.14)`): lightbox/modal se utilizado.
- Z-index (escala nomeada, nunca valores soltos): `base: 0`, `sticky: 10`, `dropdown: 20`, `modal-backdrop: 40`, `modal: 50`, `toast: 60`.

### 3.5 Movimento
- Durações: `rápida: 120 ms` (hover, foco, feedback de cópia), `base: 200 ms` (troca de foto na galeria, abertura de erro inline), `lenta: 320 ms` (barra de progresso de campanha).
- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out suave; sem bounce nem elástico).
- Movimento apenas para confirmar interação ou transição de estado; todo conteúdo começa visível sem depender de animação de entrada.
- `@media (prefers-reduced-motion: reduce)`: desliga transições/skeletons animados e reduz tudo para troca instantânea.

### 3.6 Iconografia e imagem
- Biblioteca de ícones: **Lucide** (`lucide-react`), traço `1.75 px`, tamanhos `16 px` (inline com texto/badges), `20 px` (botões e alertas), `24 px` (cabeçalho e estados vazios). Ícones decorativos usam `aria-hidden="true"`.
- Fotos dos animais:
  - Proporção fixa `4:3` nos cartões da lista e na foto principal da galeria (`object-cover`, borda `12 px`), garantindo leitura harmônica sem distorção.
  - Texto alternativo na ficha e no cartão da lista: o texto salvo pela ONG (`photo.alt`); sem texto, o nome do animal. O cartão usa `thumbnail_url` (reserva: `url`).
  - Quando `fotos` vier vazio, renderizar placeholder neutro (`--surface-subtle`) com ilustração vetorial própria e texto `"Sem foto cadastrada"` no cartão da lista; na ficha, só o texto `"{nome} ainda não tem foto"`.
  - Protótipos e seeds locais usam exclusivamente ilustrações SVG próprias em `design/brand/illustrations/`, nunca fotos baixadas de terceiros.
- QR Code Pix: renderizado em SVG puro (`#000000` sobre `#FFFFFF`) com zona de silêncio mínima de `16 px` ao redor, tamanho mínimo `200 x 200 px` e `role="img"` com `aria-label` claro.

## 4. Componentes

Todo componente tem anatomia, variantes e estados cobertos antes da implementação. Implementação sobre primitivos `shadcn/ui` adaptados aos tokens em `components/ui/`.

| Componente | Variantes | Tamanhos | Estados cobertos | Código previsto | Teste |
|---|---|---|---|---|---|
| Botão (`Button`) | `accent` (cor da ONG), `primary` (neutro `#1C1917`), `secondary` (fundo `--surface-subtle`, contorno `--border-input`), `outline` (contorno na cor da ONG: `--ong-accent-border` e `--ong-accent-text`), `ghost` | `sm` (36 px desktop / 44 px toque), `md` (44 px), `lg` (48 px) | padrão, hover, foco visível, ativo, desabilitado, carregando (`aria-busy`) | `components/ui/button.tsx` | componente + a11y |
| Campo de texto (`Input`) | padrão (texto, tel) com rótulo visível, texto de ajuda e mensagem de erro | `md` (altura 44 px) | padrão, hover, foco visível, erro (`aria-invalid` + `aria-describedby`), desabilitado | `components/ui/input.tsx` | componente + a11y |
| Caixa de seleção (`Checkbox`) | com rótulo clicável e link opcional (maioridade e ciência do aviso); borda e marcado na cor da ONG (`.ui-checkbox` em `app/globals.css`, `appearance: none`, check em SVG) | alvo mínimo 44 x 44 px | desmarcado, marcado, foco visível, erro, desabilitado | `components/ui/checkbox.tsx` | componente + a11y + E2E (`e2e/checkbox.spec.ts`) |
| Link (`Link`) | inline sublinhado, navegação de cabeçalho, voltar (breadcrumb) | `body`, `body-sm` | padrão, hover, foco visível, ativo (`aria-current="page"`) | `components/ui/link.tsx` | componente + a11y |
| Cabeçalho da ONG (`OngHeader`) | logo da ONG (`32 px`) + nome + nav: `Animais` (link com ícone em `--ong-accent-text`) e `Doar` (botão na cor da ONG com ícone); abaixo de `1024 px` só `Doar` | barra única responsiva | padrão, hover, foco, página atual (`aria-current`), fallback sem logo: quadrado liso na cor da ONG, sem iniciais | `components/layout/ong-header.tsx` | integração + visual + a11y |
| Rodapé da ONG (`OngFooter`) | logo, nome e e-mail da ONG; links `Animais`, `Doar`, `WhatsApp` e `Aviso de privacidade` com ícone; divisória e "Feito com a Plataforma de Adoção" | empilhado abaixo de `1024 px`, em linha a partir dele; links de 44 px | padrão, página atual (`aria-current`), sem logo (quadrado liso na cor da ONG, sem iniciais), sem e-mail, sem WhatsApp | `components/layout/ong-footer.tsx` | componente + a11y |
| Cartão de animal (`AnimalCard`) | foto (`thumbnail_url`), nome, linha de dados e selo, empilhados; o cartão inteiro é o link | largura fluida (foto `4:3`) | padrão, hover, foco no card/link, sem foto, `disponível`, `em tratamento`, skeleton | `components/catalog/animal-card.tsx` | componente + visual + a11y |
| Galeria de fotos (`AnimalGallery`) | slide: foto principal `4:3` com setas de 44 px sobre ela e faixa rolável com as miniaturas (`thumbnail_url`) das fotos 2 a 10; a capa é a primeira foto e volta pelas setas, sem miniatura marcada | mobile 100% (miniatura `72 x 54`; tablet `152 x 114`), desktop 7/12 (miniatura `134 x 101`) | 1 foto (sem setas nem faixa), 2–10 fotos, sem foto (ilustração fallback), troca por seta, clique e teclado, posição anunciada (`aria-live`) | `components/catalog/animal-gallery.tsx` | componente + a11y |
| Selo de status (`StatusBadge`) | `disponivel` (`--success`), `tratamento` (`--warning`), neutro; texto `12 px` em `--foreground`, borda e ponto na cor do status | `sm` | padrão (sempre com ponto e texto) | `components/ui/status-badge.tsx` | componente + a11y |
| Formulário de interesse (`InterestForm`) | página própria `/{slug}/animais/{id}/interesse` | coluna até `480 px` | padrão, enviando, enviado com WhatsApp, enviado sem WhatsApp (sem botão), erro por campo, aguardar (429), animal indisponível, falha de envio | `components/interest/interest-form.tsx` | integração + E2E + a11y |
| Bloco Pix (`PixCard`) | três cartões empilhados: QR Code SVG (`200 px`, fundo branco) com legenda; chave com `Copiar chave` (`accent`); copia e cola com `Copiar código` (`outline`) | largura fluida; na página, coluna de `480 px` a partir de `1024 px` | padrão, copiado e falha de cópia (aviso entre o QR e a chave, em `aria-live`), carregando, sem Pix cadastrado (aviso `info`), erro | `components/donations/pix-card.tsx` | componente + unitário + a11y |
| Cartão de campanha (`CampaignCard`) | título, descrição, barra de progresso (`8 px`) e linha `R$ X de R$ Y (n%)` | largura fluida; uma coluna | em andamento (0–99%), meta atingida (>= 100%), sem descrição, skeleton; no bloco: vazio (aviso `info`) e erro (aviso `danger`, Pix continua) | `components/donations/campaign-card.tsx` | componente + a11y |
| Alerta / Banner (`Alert`) | `info`, `success`, `warning`, `danger` (ícone em selo preenchido, como no Figma) | largura total | padrão (`role="status"` ou `role="alert"`), com ação de tentar novamente | `components/ui/alert.tsx` | componente + a11y |
| Esqueleto (`Skeleton`) | card de animal, ficha, bloco Pix, campanha | conforme componente | animado (desligado em `prefers-reduced-motion`) | `components/ui/skeleton.tsx` | visual |
| Estado vazio (`EmptyState`) | lista sem animais, sem Pix, sem campanhas, 404 | centralizado | ícone/ilustração, título claro, explicação e próxima ação | `components/ui/empty-state.tsx` | componente + a11y |

## 5. Padrões de interface
- **Formulários**:
  - Rótulo sempre visível acima do campo (nunca usar `placeholder` como substituto de rótulo).
  - Validação leve ao sair do campo e validação completa no envio (sincronizada com as regras do `openapi.yaml`).
  - Erro exibido imediatamente abaixo do campo ligado por `aria-describedby`, acompanhado de resumo/foco automático no primeiro campo inválido.
  - Nenhum dado digitado é apagado em erro de rede ou `429`.
- **Feedback**:
  - Cópia de chave Pix / copia e cola: aviso `"Copiado"` (ou `"Não deu para copiar"`) em região `aria-live="polite"`; o rótulo do botão não muda e o foco fica nele.
  - Erros de envio (`422`, `429`, `500`) e sucesso do formulário de interesse: alerta inline dentro do contexto da ação (nunca esconder erro atrás de toast que some sozinho).
- **Carregamento**:
  - Skeletons estruturais com a mesma geometria do conteúdo final para evitar CLS (`< 0,1`), aplicados quando o carregamento ultrapassa `150 ms` ou durante transições de rota (`loading.tsx`).
  - Botões em submissão exibem indicador discreto + texto de ação em curso (`"Enviando..."`) com `disabled` e `aria-busy="true"`.
- **Estado vazio**: alerta informativo (`Alert` `info`) explicando de forma direta que não há itens no momento (`"Nenhum animal para adoção agora"` / `"Volte em alguns dias."`, `"Pix ainda não disponível"`, `"Nenhuma campanha agora"`).
- **Estado de erro**: alerta de erro (`Alert` `danger`) explicando em linguagem simples o que falhou (sem expor stack trace ou código técnico cru) com ação secundária `"Tentar de novo"` (e link de retorno quando aplicável, como `"Todos os animais"` em C02). Erro de layout de `/{slug}` (API da ONG fora do ar) cai no `app/error.tsx` da raiz, que escolhe o título pelo caminho (aviso, Pix ou animais).
- **Navegação**:
  - Profundidade máxima de 2 níveis: `/{slug}` -> `/{slug}/animais/{id}` e `/{slug}` <-> `/{slug}/doar` / `/{slug}/privacidade`.
  - Cabeçalho fixo discreto com marca da ONG à esquerda e os links `Animais` e `Doar` à direita (telefone e tablet: só `Doar`; `Animais` fica no rodapé); a rolagem desconta o cabeçalho (`scroll-padding-top`); link `"Pular para o conteúdo"` (`skip link`) como primeiro item focável em todas as páginas.
  - Link para `/{slug}/privacidade` presente no rodapé de todas as telas e inline no formulário de interesse.
- **Responsividade**:
  - Layout funciona a partir de `320 px`, sem rolagem horizontal.
  - Em `390 px`, cabeçalho mantém logo + nome da ONG (truncamento seguro se longo) e links sem quebra deselegante; ficha do animal empilha galeria -> resumo/CTA -> história -> formulário; página de doação empilha QR Code + copia e cola -> campanhas.
  - Nenhuma tabela larga ou bloco horizontal com overflow; strings longas (`pix.copia_e_cola`) quebram corretamente dentro do contêiner.

## 6. Acessibilidade (WCAG 2.2 AA e LBI)
- Meta obrigatória: **WCAG 2.2 nível AA** e conformidade com a **Lei Brasileira de Inclusão (Lei nº 13.146/2015, art. 63)**.
- Landmarks semânticos em todas as páginas: `<header>`, `<nav aria-label="...">`, `<main id="conteudo">`, `<footer>`, além de `skip link` visível no foco.
- Hierarquia única de cabeçalhos (`h1` único por página, sem pular níveis).
- Navegação 100% operável por teclado (Tab, Shift+Tab, Enter, Space, setas na galeria) com anel de foco de alto contraste (`--focus-ring`) nunca removido.
- Contraste validado dinamicamente para a cor de cada ONG (`--ong-accent-foreground` e `--ong-accent-text`).
- Campos de formulário com `<label for>`, `autocomplete` apropriado (`name`, `tel`), `inputmode="tel"`, `aria-invalid`, `aria-describedby` e checkboxes com área clicável mínima de `44 x 44 px`.
- Campo isca (`site`) totalmente invisível para leitores de tela e teclado (`aria-hidden="true"`, `tabindex="-1"`, `autocomplete="off"`).
- Barras de progresso de campanhas usam `role="progressbar"` com `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax` e rótulo legível.
- Texto redimensionável até `200%` sem perda de conteúdo ou sobreposição.
- Verificação automatizada com `@axe-core/playwright` no CI em todas as rotas e estados + checklist completo em [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) e revisão manual de teclado e VoiceOver antes de cada marco (ver [docs/TESTING.md](docs/TESTING.md)).

## 7. Conteúdo e microcopy
- Idioma da UI: `pt-BR` (somente português brasileiro no MVP).
- Tratamento: **você**, informal-respeitoso, claro e acolhedor.
- Tom: humano, objetivo e transparente — sem exagerar no sentimentalismo nem soar burocrático.
- Exemplos de rótulos e mensagens:
  - CTA principal da ficha: `"Quero adotar"`; botão de envio `"Enviar interesse"`; depois do envio, `"Abrir conversa no WhatsApp"`.
  - Status do animal: `"Disponível"` e `"Em tratamento"` (nunca códigos crus como `disponivel` ou `femea`; mapear para `"Cachorro"`/`"Cachorra"`, `"Gato"`/`"Gata"` conforme o sexo do animal, `"Outro"`, `"Macho"`, `"Fêmea"`, `"Porte pequeno"`, `"Porte médio"`, `"Porte grande"`).
  - Erro de campo com prefixo: `"Erro: informe um telefone."`
  - Erro 429: `"Muitos envios agora"` / `"Aguarde 10 minutos. Seus dados continuam preenchidos."`
  - Confirmação sem WhatsApp: `"A ONG recebeu seu contato e vai falar com você pelo telefone informado."`
  - Link no formulário: `"Ler o aviso de privacidade"`.
  - Nota de doação: `"A doação vai direto para a conta da ONG. A Plataforma de Adoção não recebe nem intermedia valores."`
- Formatos:
  - Datas: `dd/mm/aaaa` (quando exibidas).
  - Moeda: `R$ 1.850,00` (`Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`).
  - Números e percentuais: separador brasileiro (`62%`, `1.200`).
  - Capitalização: frase (apenas a primeira letra maiúscula) em títulos, abas e botões (`"Copiar código Pix"`, `"Carregar mais"`).

## 8. Regras (anti "AI slop")
- Sem degradê decorativo, sem texto em degradê (`background-clip: text`), sem glassmorphism e sem emoji na interface.
- Sem borda lateral grossa colorida (`border-left > 1px`) em cartões ou alertas; usar borda completa sutil (`1 px`) + fundo suave semântico + ícone claro.
- Sem cartão dentro de cartão (aninhamento de superfícies com borda/sombra).
- Sem micro-rótulos em caixa alta com espaçamento exagerado acima de cada seção, nem numeração decorativa (`01 / 02 / 03`) onde não há sequência real.
- Um único botão de destaque (`--ong-accent`) por tela/contexto; ações secundárias usam contorno ou link.
- Sem fotos de bancos externos ou marcas de ONGs reais em protótipos, seeds e capturas; usar ilustrações próprias e ONGs fictícias.
- Sem texto vazando do contêiner em `390 px` (inclusive payloads Pix e nomes longos de ONG).

## Fluxo de protótipo e revisão

O inventário e o status de cada tela vivem em [design/telas.md](design/telas.md); o passo a passo está em [design/README.md](design/README.md). Conforme o plano provisório do MVP (`../ong-api/docs/plano-mvp.md`), todos os artefatos abaixo ficam marcados como `provisório, pendente de revisão (2026-12-08)` até a revisão final do Lucas.

1. Definir a tela a partir das histórias do [docs/PRD.md](docs/PRD.md) e do contrato `../ong-api/openapi.yaml`.
2. Prototipar em HTML estático em `design/prototypes/` usando exclusivamente os tokens deste arquivo.
3. Cobrir os estados aplicáveis (padrão, vazio, carregando, erro) e gerar capturas desktop (`1280 px`) e mobile (`390 px`) em `design/screenshots/`.
4. Registrar em [design/telas.md](design/telas.md) como `provisório, pendente de revisão (2026-12-08)`.
5. Na implementação em Next.js, manter aderência aos protótipos e validar com Playwright + `@axe-core/playwright`.
6. Na revisão final do Lucas, ajustes viram issues e só então os status mudam após confirmação explícita.

## Referências visuais
- Protótipos HTML estáticos deste repositório: [design/prototypes/](design/prototypes/).
- Capturas desktop (`1280 px`) e mobile (`390 px`): [design/screenshots/](design/screenshots/).
- Arquivos de marca neutra e ilustrações próprias: [design/brand/](design/brand/).

## Histórico
- 2026-12-10: suporte a modo escuro (`prefers-color-scheme: dark`), tokens alinhados ao Figma aprovado e derivação da cor da ONG por tema conforme ADR-0008 (issue #26).
- 2026-12-08: definição completa do design system do catálogo público (`provisório, pendente de revisão (2026-12-08)`).
