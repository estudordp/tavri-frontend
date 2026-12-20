# TAVRI — Mapeamento Componentes Stitch → PrimeNG

Base: design system em `tavri_corporativo_design_system.md` e telas exportadas do Stitch em `stitch/*/code.html`.
Objetivo: orientar a implementação frontend em Angular + PrimeNG sem perder a identidade visual definida.

## 1. Botões

| Componente Stitch | data-component-id / classe | PrimeNG equivalente | Notas de estilo |
|---|---|---|---|
| Primário | `button-primary`, `bg-light-primary text-light-on-primary` | `p-button` com `p-button-primary` | background `#2F3C4F`, texto branco, radius 6px, transition 100ms |
| Secundário | `button-secondary`, `bg-light-surface border` | `p-button` com `p-button-secondary` (override) | fundo superfície, borda `#E2E8F0`, texto `#1E293B` |
| Texto | `button-text` (implícito) | `p-button` com `p-button-text` | sem fundo, apenas texto |
| Destrutivo | `button-destructive` | `p-button` com `p-button-danger` | override para `#DC2626` |
| Ícone | `button-icon`, `w-9 h-9` | `p-button` icon-only, `p-button-icon-only` | 36×36 px, radius 6px |
| Com ícone + label | `button-with-icon` | `p-button` com ícone à esquerda | label em `label-lg` |

**Exemplo SCSS de override PrimeNG:**
```scss
.p-button.p-button-primary {
  background-color: #2F3C4F;
  border-color: #2F3C4F;
  color: #FFFFFF;
  border-radius: 6px;
  font-family: var(--tavri-font-sans);
  font-size: 14px;
  font-weight: 500;
  transition: background-color 100ms ease-out;
}
.p-button.p-button-primary:hover {
  opacity: 0.9;
}
```

## 2. Campos de entrada

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `input-field-text` | `p-inputText` | fundo `#FFFFFF`, borda `#E2E8F0`, foco com ring `#2F3C4F`, radius 6px |
| `input-field-error` | `p-inputText.ng-invalid.ng-touched` + `p-message` | erro em `#DC2626`, mensagem abaixo do campo |
| `input-field-icon` | `p-inputText` com ícone à esquerda | ícone Material Symbols `#506F86` |
| Select | `p-dropdown` | mesma aparência do input, seta à direita |
| Date picker | `p-calendar` | input + ícone calendário, formato `DD/MM/AAAA` |
| Autocomplete | `p-autoComplete` | busca global e filtros de tela |
| Upload | `p-fileUpload` | modo simples, validação de tipo/tamanho |

Regras de foco: `focus:ring-1 focus:ring-light-primary`, nunca outline nativo do browser sem substituição visível.

## 3. Tabelas

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `table-standard` | `p-table` | cabeçalho fundo `#F8FAFC`, bordas `#E2E8F0`, zebra opcional, hover `#F8FAFC` |
| Filtros de coluna | `p-table` + filtros no header | inputs inline acima da tabela |
| Paginação | `p-paginator` | números tabulares em JetBrains Mono |
| Seleção de colunas | `p-table` colReorder / toggle | quando útil (doc 06, item 79) |

## 4. Badges / Status

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `badge-status` (genérico) | `p-badge` | sempre com ponto/ícone + texto, nunca só cor (doc 06, item 90) |
| `badge-success` | `p-badge` com classe custom `tavri-badge-success` | fundo `#ECFDF5`, texto `#15803D` |
| `badge-warning` | `p-badge` com classe custom `tavri-badge-warning` | fundo `#FEF6E6`, texto `#9A5B00` |
| `badge-error` | `p-badge` com classe custom `tavri-badge-error` | fundo `#FEF2F2`, texto `#B91C1C` |
| `badge-info` | `p-badge` com classe custom `tavri-badge-info` | fundo `#EEF3F7`, texto `#2F3C4F` |
| `badge-dot` | `p-badge` valor apenas ponto | indicador de notificação não lida |
| `badge-numeric` | `p-badge` número | contagem (ex.: 4 notificações) |

## 5. Cards

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `card-outlined` | `p-card` ou `div` com classe custom | borda 1px `#E2E8F0`, fundo branco, radius 8px, sem sombra pesada |
| `card-action` | `p-card` clicável | hover discreto |
| `card-interactive` | `p-card` com ações | para KPIs e itens clicáveis |

Usar cards com moderação (doc 08, item 241: "cards de KPI usados com moderação").

## 6. Tabs

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `tabs` | `p-tabView` | abas com texto `label-md`, indicador ativo `#2F3C4F` |

## 7. Drawers e Modais

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| Drawer (edição rápida) | `p-sidebar` | desliza da direita, backdrop `#2F3C4F/40`, fechar com X e clique fora |
| Modal (fluxos complexos) | `p-dialog` | centralizado, backdrop escuro, radius 8px |
| Confirmação crítica | `p-confirmDialog` | explica consequência, não apenas "tem certeza?" |

Doc 06, item 81: drawer para edição rápida; página dedicada para fluxos complexos.

## 8. Timeline

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `timeline` | `p-timeline` | histórico de contrato, viagem, ocorrência; eventos com data/hora em mono |

## 9. Calendário / Agenda

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `calendário` | `p-calendar` (view: month) ou `p-schedule` (se disponível na versão) | grade diária/semanal de viagens, filtros de turno |

Se `p-schedule` não estiver disponível na versão do PrimeNG, implementar grade custom com CSS Grid respeitando tokens.

## 10. Gráficos

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `gráficos` | `p-chart` (Chart.js) | barras monocromáticas, grid tracejado `#E2E8F0`, sem 3D (doc 08, item 23), sempre com título, unidade, legenda e período (doc 06, item 89) |

## 11. Notificações / Toasts

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `notificações/toasts` | `p-toast` | discretos, posição canto superior direito, auto-dismiss, acionáveis (doc 06, item 83) |

## 12. Skeletons e Empty States

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `skeletons` | `p-skeleton` | blocos animados enquanto carrega |
| `empty states` | `div` custom ou `p-message` | ilustração/texto de orientação para primeira ação (doc 06, item 84) |

## 13. Breadcrumbs

| Componente Stitch | PrimeNG equivalente | Notas |
|---|---|---|
| `breadcrumbs` | `p-breadcrumb` | raiz TAVRI > módulo > tela; textos `body-sm` em `#506F86`, último item `label-md` em `#1E293B` |

## 14. Shell da aplicação (layout)

| Item Stitch | Implementação Angular/PrimeNG |
|---|---|
| Sidebar recolhível (248px / 72px) | `p-sidebar` em modo permanente no desktop, drawer no mobile; toggle com ícone `code` |
| Header global (64px) | `div` fixo no topo com busca global, seletor de filial, notificações, ajuda, avatar |
| Busca global | `p-inputText` com atalho `⌘ F` em JetBrains Mono |
| Seletor de filial | `p-dropdown` com `location_on` |
| Breadcrumb | `p-breadcrumb` abaixo do header |

## 15. Regras gerais de estilo (SCSS)

- Nunca usar gradientes decorativos, sombras pesadas, texto branco sobre `#FBB040`.
- Border 1px `#E2E8F0` entre superfícies; radius consistente (6px padrão).
- Valores em BRL, datas e placas em `tabular-nums` + fonte mono.
- Toda cor de status acompanhada de ícone/ponto e rótulo textual.
- Sentence case em títulos, botões, rótulos. Nada de ALL-CAPS (doc 06, princípios de tipografia).
- Respeitar `prefers-reduced-motion`; transições 100–200ms.

## 16. Tema PrimeNG recomendado

Usar um tema leve (ex.: `saga-blue` ou `lara-light-blue`) como base e sobrescrever as variáveis SCSS do PrimeNG com os tokens de `tokens.scss`, em vez de criar tema do zero. Ajustes críticos:
- `--surface-ground` / `--surface-section`: `#F8FAFC`
- `--primary-color`: `#2F3C4F`
- `--accent-color`: `#FBB040`
- `--font-family`: `Inter`
