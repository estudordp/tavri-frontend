---
name: "TAVRI Corporativo — Design System"
description: "Sistema de design B2B SaaS monocromático de alto contraste (inspirado no UI Kit Venture), adaptado para gestão de transporte corporativo de passageiros."
---

## Overview

O **TAVRI Corporativo** adota uma estética SaaS B2B executiva de alto contraste. A interface combina **barra lateral e cabeçalhos institucionais em azul-marinho ardósia (`#2F3C4F`)**, **área de trabalho em cinza azulado suave (`#F8FAFC`)** com **cards brancos (`#FFFFFF`)** delimitados por bordas de `1px` (`#E2E8F0`), tipografia geométrica nítida (**Inter** + **JetBrains Mono**), **azul aço (`#506F86`)** para apoios e estados ativos, e **âmbar quente (`#FBB040`)** para destaques estratégicos e ações de ênfase.

Cores semânticas (`success`, `warning`, `info`, `error`) mantêm leitura imediata sem ruído visual.

### Do's and Don'ts

- **Faça:** Use `#2F3C4F` (`light-primary`) na barra lateral interna, cabeçalhos institucionais e botões primários sobre fundo claro, mantendo `#F8FAFC` (`light-surface-container-low`) como fundo da área de trabalho e `#FFFFFF` (`light-surface`) nos cards.
- **Faça:** Use `#506F86` (`light-secondary`) para itens ativos na barra lateral escura, ações secundárias e séries comparativas em gráficos.
- **Faça:** Use `#FBB040` (`accent`) para o selo da marca, indicador ativo na sidebar e CTAs de destaque sobre superfícies escuras (`#2F3C4F`), sempre pareado com texto escuro (`#2F3C4F`).
- **Faça:** Acompanhe toda cor semântica de status (ativo, pendente, alerta, erro) com indicador visual (ponto ou ícone) e rótulo textual.
- **Faça:** Use `tabular-nums` e `font-mono` para valores em BRL (`R$`), horários (`HH:MM`), datas (`DD/MM/AAAA`), placas e códigos de contrato.
- **Não faça:** Não use gradientes decorativos, sombras pesadas, gráficos 3D ou texto branco sobre `#FBB040`.

## Colors

A paleta combina superfície neutra clara com a tríade corporativa da TAVRI: **azul-marinho ardósia (`#2F3C4F`)**, **azul aço (`#506F86`)** e **âmbar (`#FBB040`)**, garantindo contraste WCAG >= 4.5:1 em todos os pares de superfície e texto.

- **Primary (`#2F3C4F`):** Ações primárias, textos de título, ícones ativos, barras de destaque em gráficos e estado ativo de paginação.
- **Secondary (`#506F86`):** Ações secundárias, apoios visuais, séries comparativas e estados de foco/hover.
- **Accent (`#FBB040`):** Destaques pontuais, alertas e marcadores de ênfase (sempre pareado com texto `#2F3C4F`).
- **Surface (`#FFFFFF`) & Surface Container Low (`#F8FAFC`):** Área de trabalho branca pura contrastada pela barra lateral e cabeçalhos de tabela em cinza azulado suave.
- **Status (`success`, `warning`, `error`, `info`):** Pílulas de status com fundo suave e texto/ponto saturado de alto contraste.

```yaml
colors:
  accent: "#FBB040"
  on-accent: "#2F3C4F"
  success: "#16A34A"
  on-success: "#FFFFFF"
  success-container: "#ECFDF5"
  on-success-container: "#15803D"
  warning: "#FBB040"
  on-warning: "#2F3C4F"
  warning-container: "#FEF6E6"
  on-warning-container: "#9A5B00"
  info: "#506F86"
  on-info: "#FFFFFF"
  info-container: "#EEF3F7"
  on-info-container: "#2F3C4F"
  light:
    primary: "#2F3C4F"
    on-primary: "#FFFFFF"
    primary-container: "#F8FAFC"
    on-primary-container: "#2F3C4F"
    secondary: "#506F86"
    on-secondary: "#FFFFFF"
    secondary-container: "#EEF2F6"
    on-secondary-container: "#2F3C4F"
    tertiary: "#506F86"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FEF6E6"
    on-tertiary-container: "#2F3C4F"
    error: "#DC2626"
    on-error: "#FFFFFF"
    error-container: "#FEF2F2"
    on-error-container: "#B91C1C"
    background: "#FFFFFF"
    on-background: "#1E293B"
    surface: "#FFFFFF"
    surface-dim: "#F1F5F9"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8FAFC"
    surface-container: "#F1F5F9"
    surface-container-high: "#E2E8F0"
    surface-container-highest: "#CBD5E1"
    on-surface: "#1E293B"
    surface-variant: "#EEF2F6"
    on-surface-variant: "#506F86"
    outline: "#94A3B8"
    outline-variant: "#E2E8F0"
    inverse-surface: "#2F3C4F"
    inverse-on-surface: "#FFFFFF"
    inverse-primary: "#FBB040"
  dark:
    primary: "#F8FAFC"
    on-primary: "#2F3C4F"
    primary-container: "#1E293B"
    on-primary-container: "#F8FAFC"
    secondary: "#94B0C4"
    on-secondary: "#16202C"
    secondary-container: "#2F3C4F"
    on-secondary-container: "#F1F5F9"
    tertiary: "#FBB040"
    on-tertiary: "#2F3C4F"
    tertiary-container: "#2F3C4F"
    on-tertiary-container: "#FEF6E6"
    error: "#FCA5A5"
    on-error: "#7F1D1D"
    error-container: "#991B1B"
    on-error-container: "#FEE2E2"
    background: "#16202C"
    on-background: "#F1F5F9"
    surface: "#16202C"
    surface-dim: "#16202C"
    surface-bright: "#2F3C4F"
    surface-container-lowest: "#16202C"
    surface-container-low: "#1E293B"
    surface-container: "#2F3C4F"
    surface-container-high: "#3E4F66"
    surface-container-highest: "#506F86"
    on-surface: "#F1F5F9"
    surface-variant: "#2F3C4F"
    on-surface-variant: "#CBD5E1"
    outline: "#64748B"
    outline-variant: "#2F3C4F"
    inverse-surface: "#F8FAFC"
    inverse-on-surface: "#2F3C4F"
    inverse-primary: "#2F3C4F"
```

## Typography

A tipografia utiliza **Inter** para títulos, navegação, rótulos e leitura contínua, reproduzindo a clareza geométrica do UI Kit de referência. **JetBrains Mono** é aplicada a atalhos de teclado (`⌘ F`), códigos de contrato, placas de veículos e valores numéricos tabulares.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.1px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
```

## Layout & Spacing

A aplicação adota estrutura **desktop-first** responsiva com **Sidebar lateral recolhível** (`248px` expandida, `72px` recolhida) em `#FAFAFA`, **Header global** (`64px` de altura) fixo no topo da área de trabalho e conteúdo principal em **Fluid Grid de 12 colunas** com margem interna de `24px` (`page-margin`) e espaçamento regular em múltiplos de `4px` e `8px`. Em telas menores (`< 1024px`), a sidebar recolhe para drawer lateral.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Design plano estrutural com **bordas nítidas de `1px` (`light-outline-variant: #E5E7EB`)** sobre fundo branco puro (`#FFFFFF`), separando a sidebar (`#FAFAFA`), cabeçalhos de tabela, cards de KPI e painéis de gráficos sem sombras pesadas.

## Shapes

Cantos levemente arredondados e consistentes: `6px` (`DEFAULT`) para botões, inputs e itens ativos de menu; `8px`–`10px` (`md`/`lg`) para cards, tabelas e painéis; `9999px` (`full`) para badges de status e avatares.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 10px
  xl: 12px
  full: 9999px
```

## Motion & Micro-interaction

Transições curtas e precisas (`100ms` para estados de botões e linhas; `200ms` para recolhimento da sidebar e drawers), respeitando `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tom de voz:** Direto, técnico e confiável.
- **Capitalização:** Sentence case em títulos, botões, rótulos e itens de menu.
- **Terminologia:** *empresa contratante*, *linha*, *itinerário*, *viagem*, *ocorrência*, *medição*, *filial*.
- **Formatos:** Português do Brasil (`pt-BR`), datas `DD/MM/AAAA`, horários `HH:MM` (24h), moeda `R$ 1.234,56`.

## Components

- `components/button.html` — Botões (`button-primary`, `button-secondary`, `button-tertiary`, `button-destructive`, `button-icon`, `button-with-icon`)
- `components/badge.html` — Badges (`badge-numeric`, `badge-status`, `badge-success`, `badge-warning`, `badge-error`, `badge-dot`)
- `components/input-field.html` — Campos (`input-field-text`, `input-field-error`, `input-field-icon`)
- `components/card.html` — Cards (`card-outlined`, `card-action`, `card-interactive`)
- `components/table.html` — Tabelas (`table-standard`)
