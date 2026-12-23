# luck-select



<!-- Auto Generated Below -->


## Overview

Seleção nativa no poço rebaixado, com rótulo fixo e chevron que gira no foco.
Sem `label`, vira um campo compacto (mesma altura de `.luck-input`) nomeado pelo `<label for>` ou
`aria-label` da página.
Opções via `options` (array ou JSON) ou `<option>` filhos.

## Properties

| Property      | Attribute     | Description                                                                              | Type                       | Default     |
| ------------- | ------------- | ---------------------------------------------------------------------------------------- | -------------------------- | ----------- |
| `disabled`    | `disabled`    |                                                                                          | `boolean`                  | `false`     |
| `error`       | `error`       |                                                                                          | `string \| undefined`      | `undefined` |
| `hint`        | `hint`        |                                                                                          | `string \| undefined`      | `undefined` |
| `icon`        | `icon`        |                                                                                          | `string \| undefined`      | `undefined` |
| `invalid`     | `invalid`     | Marca o campo como inválido sem mostrar mensagem (quando a tela mostra o erro por fora). | `boolean`                  | `false`     |
| `label`       | `label`       | Rótulo interno. Omita quando a tela já tem o seu próprio rótulo.                         | `string \| undefined`      | `undefined` |
| `name`        | `name`        |                                                                                          | `string \| undefined`      | `undefined` |
| `options`     | `options`     | `["A","B"]` ou `[{ value, label, disabled? }]`. Também aceita JSON no atributo.          | `SelectOption[] \| string` | `[]`        |
| `placeholder` | `placeholder` | Opção vazia e desabilitada mostrada enquanto nada foi escolhido.                         | `string \| undefined`      | `undefined` |
| `required`    | `required`    |                                                                                          | `boolean`                  | `false`     |
| `value`       | `value`       |                                                                                          | `string`                   | `""`        |


## Events

| Event        | Description                                 | Type                              |
| ------------ | ------------------------------------------- | --------------------------------- |
| `luckBlur`   |                                             | `CustomEvent<void>`               |
| `luckChange` | Emitido quando o usuário escolhe uma opção. | `CustomEvent<{ value: string; }>` |
| `luckFocus`  |                                             | `CustomEvent<void>`               |


## Methods

### `setFocus() => Promise<void>`



#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


## Shadow Parts

| Part        | Description           |
| ----------- | --------------------- |
| `"control"` | O `<select>` interno. |


## Dependencies

### Depends on

- [luck-icon](../luck-icon)

### Graph
```mermaid
graph TD;
  luck-select --> luck-icon
  style luck-select fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


