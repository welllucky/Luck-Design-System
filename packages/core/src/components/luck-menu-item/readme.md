# luck-menu-item



<!-- Auto Generated Below -->


## Overview

Item de um `luck-menu`. O menu escuta o clique e emite `luckSelect` com o `value` do item.

## Properties

| Property   | Attribute  | Description                                       | Type                    | Default     |
| ---------- | ---------- | ------------------------------------------------- | ----------------------- | ----------- |
| `disabled` | `disabled` |                                                   | `boolean`               | `false`     |
| `icon`     | `icon`     | Ícone Lucide antes do rótulo.                     | `string \| undefined`   | `undefined` |
| `tone`     | `tone`     | `danger` para ações destrutivas.                  | `"danger" \| "neutral"` | `"neutral"` |
| `value`    | `value`    | Identifica o item no evento `luckSelect` do menu. | `string \| undefined`   | `undefined` |


## Slots

| Slot | Description     |
| ---- | --------------- |
|      | Rótulo do item. |


## Dependencies

### Depends on

- [luck-icon](../luck-icon)

### Graph
```mermaid
graph TD;
  luck-menu-item --> luck-icon
  style luck-menu-item fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


