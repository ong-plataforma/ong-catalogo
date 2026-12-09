# Identidade visual — Plataforma de Adoção (Catálogo)

Status: provisório, pendente de revisão (2026-12-08).

Arquivos mestre da marca neutra **Plataforma de Adoção** e das ilustrações vetoriais próprias usadas nos protótipos do catálogo público.

## Arquivos da marca
| Arquivo | Uso |
|---|---|
| [logo-mark.svg](logo-mark.svg) | Símbolo isolado (favicon, rodapé compacto, assinatura mínima) sobre fundos claros (`#FAFAF9`, `#FFFFFF`) |
| [logo-horizontal.svg](logo-horizontal.svg) | Símbolo + nome **Plataforma de Adoção** para rodapé, aviso de privacidade e documentação sobre fundos claros |
| [logo-mono-light.svg](logo-mono-light.svg) | Versão monocromática branca (`#FFFFFF`) para fundos escuros (`#1C1917`) |
| [ong-fallback-avatar.svg](ong-fallback-avatar.svg) | Avatar neutro exibido quando uma ONG ainda não cadastrou logo (`logo_url: null`) |

## Regras de uso (white label)
1. **A ONG vem primeiro no cabeçalho**: nas telas públicas (`/{slug}/*`), o topo exibe o logo (ou monograma/fallback) e o nome da ONG (`ong.nome`). A marca **Plataforma de Adoção** fica restrita ao rodapé e ao aviso de privacidade (identificando a operadora).
2. **Área livre e tamanho mínimo**: preservar margem livre de `0,5x` a altura do símbolo em todos os lados. Nunca renderizar o símbolo abaixo de `20 px` ou o logo horizontal abaixo de `120 px` de largura.
3. **Cor da ONG (`ong.cor`)**: padrão `#0F766E`. O texto e os ícones sobre a cor da ONG usam exclusivamente `#FFFFFF` ou `#000000`, escolhendo o de maior contraste WCAG 2.2 AA. Nunca colorir o símbolo neutro da plataforma com a cor da ONG.
4. **Nenhuma marca real em exemplos**: demonstrações, protótipos e testes usam apenas ONGs fictícias (ex.: *Instituto Patas do Sul* com `#0F766E` e *Abrigo Raio de Sol* com `#F59E0B`).

## Ilustrações próprias (`illustrations/`)
Como nenhuma foto de terceiros é baixada para protótipos e seeds locais, a pasta [illustrations/](illustrations/) contém ilustrações vetoriais próprias (`4:3`) de animais fictícios e estado vazio:
- `dog-caramelo.svg`, `dog-caramelo-2.svg`, `dog-caramelo-3.svg` (galeria de exemplo)
- `cat-rajado.svg`, `dog-preto.svg`, `cat-tricolor.svg`, `dog-pequeno.svg`
- `empty-animals.svg` (estado vazio)
