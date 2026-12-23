# luck-menu



<!-- Auto Generated Below -->


## Overview

Menu suspenso aberto por um gatilho. Setas, Home e End movem o foco; Esc fecha e devolve o foco ao
gatilho; clique fora fecha. A escolha emite `luckSelect` com o `value` do `luck-menu-item`.

## Properties

| Property | Attribute | Description                                                                                             | Type                  | Default     |
| -------- | --------- | ------------------------------------------------------------------------------------------------------- | --------------------- | ----------- |
| `align`  | `align`   | Lado em que o painel se alinha ao gatilho.                                                              | `"end" \| "start"`    | `"start"`   |
| `label`  | `label`   | Nome acessível do menu.                                                                                 | `string \| undefined` | `undefined` |
| `open`   | `open`    |                                                                                                         | `boolean`             | `false`     |
| `side`   | `side`    | Abre para baixo (padrão) ou para cima, quando o gatilho fica no rodapé da tela ou de uma barra lateral. | `"bottom" \| "top"`   | `"bottom"`  |


## Events

| Event        | Description                             | Type                                           |
| ------------ | --------------------------------------- | ---------------------------------------------- |
| `luckSelect` | Emitido ao escolher um item habilitado. | `CustomEvent<{ value: string \| undefined; }>` |


## Methods

### `hide() => Promise<void>`

Fecha o menu.

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Abre o menu e foca o primeiro item.

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description                                            |
| ----------- | ------------------------------------------------------ |
|             | Os `luck-menu-item` (e `luck-separator`).              |
| `"trigger"` | Elemento focável que abre o menu (ex.: `luck-button`). |


## Shadow Parts

| Part      | Description        |
| --------- | ------------------ |
| `"panel"` | A lista flutuante. |


----------------------------------------------


