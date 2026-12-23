# luck-segmented



<!-- Auto Generated Below -->


## Overview

Escolha única entre poucas opções curtas, sempre à vista: densidade, alcance, grafo ou lista.
Para trocar painéis de conteúdo, use `luck-tabs`; para um campo de formulário, `luck-radio-group`.

Quando todas as opções têm `href`, vira uma navegação de links com `aria-current`: o estado mora na
URL e funciona ao abrir em outra aba. Sem `href`, é um grupo de escolha com setas, Home e End.

## Properties

| Property             | Attribute    | Description                                                           | Type                          | Default     |
| -------------------- | ------------ | --------------------------------------------------------------------- | ----------------------------- | ----------- |
| `fullWidth`          | `full-width` | Opções dividem a largura toda.                                        | `boolean`                     | `false`     |
| `label` _(required)_ | `label`      | Nome do grupo para leitores de tela.                                  | `string`                      | `undefined` |
| `options`            | `options`    | Opções: array ou JSON de `{ value, label, icon?, href?, disabled? }`. | `SegmentedOption[] \| string` | `[]`        |
| `value`              | `value`      | Opção ligada. Sem valor, nenhuma está.                                | `string \| undefined`         | `undefined` |


## Events

| Event          | Description                                                                        | Type                                            |
| -------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------- |
| `luckChange`   | A escolha mudou (modo sem links).                                                  | `CustomEvent<{ value: string; }>`               |
| `luckNavigate` | Clique num link; `preventDefault()` deixa a navegação com o roteador da aplicação. | `CustomEvent<{ value: string; href: string; }>` |


## Shadow Parts

| Part      | Description          |
| --------- | -------------------- |
| `"track"` | O trilho das opções. |


## Dependencies

### Depends on

- [luck-icon](../luck-icon)

### Graph
```mermaid
graph TD;
  luck-segmented --> luck-icon
  style luck-segmented fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


