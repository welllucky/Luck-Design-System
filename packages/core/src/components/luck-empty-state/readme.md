# luck-empty-state



<!-- Auto Generated Below -->


## Overview

Estado vazio: explica por que não há conteúdo e oferece o próximo passo, em vez de uma tela em branco.

## Properties

| Property               | Attribute     | Description                       | Type                  | Default     |
| ---------------------- | ------------- | --------------------------------- | --------------------- | ----------- |
| `description`          | `description` | Explicação de uma ou duas linhas. | `string \| undefined` | `undefined` |
| `heading` _(required)_ | `heading`     | Título curto: o que está vazio.   | `string`              | `undefined` |
| `icon`                 | `icon`        | Ícone Lucide no topo.             | `string \| undefined` | `undefined` |


## Slots

| Slot       | Description                          |
| ---------- | ------------------------------------ |
|            | Texto de apoio adicional (opcional). |
| `"action"` | Botões ou links da ação principal.   |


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


