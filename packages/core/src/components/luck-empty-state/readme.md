# luck-empty-state



<!-- Auto Generated Below -->


## Overview

Estado vazio: explica por que não há conteúdo e oferece o próximo passo, em vez de uma tela em branco.

## Properties

| Property               | Attribute       | Description                                                                        | Type                    | Default     |
| ---------------------- | --------------- | ---------------------------------------------------------------------------------- | ----------------------- | ----------- |
| `description`          | `description`   | Explicação de uma ou duas linhas.                                                  | `string \| undefined`   | `undefined` |
| `heading` _(required)_ | `heading`       | Título curto: o que está vazio.                                                    | `string`                | `undefined` |
| `headingLevel`         | `heading-level` | Nível do título na hierarquia da página (2 a 6), para entrar no esboço de títulos. | `2 \| 3 \| 4 \| 5 \| 6` | `3`         |
| `icon`                 | `icon`          | Ícone Lucide no topo.                                                              | `string \| undefined`   | `undefined` |


## Slots

| Slot       | Description                                                                                  |
| ---------- | -------------------------------------------------------------------------------------------- |
|            | Texto de apoio adicional (opcional).                                                         |
| `"action"` | Botões ou links da ação principal.                                                           |
| `"icon"`   | Ícone próprio (SVG), quando ele não está no registro do Luck. A prop `icon` tem precedência. |


## Shadow Parts

| Part    | Description        |
| ------- | ------------------ |
| `"box"` | A caixa tracejada. |


## Dependencies

### Depends on

- [luck-icon](../luck-icon)

### Graph
```mermaid
graph TD;
  luck-empty-state --> luck-icon
  style luck-empty-state fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


