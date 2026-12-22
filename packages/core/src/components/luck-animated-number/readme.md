# luck-animated-number



<!-- Auto Generated Below -->


## Overview

Número que sobe (ou desce) até o valor novo com desaceleração. Formata com `Intl.NumberFormat`.
Leitores de tela recebem só o valor final; com movimento reduzido, o valor aparece sem animação.
A primeira renderização anima a partir de `from`; use `animate-first="false"` para começar no valor.

## Properties

| Property         | Attribute         | Description                                                       | Type                                   | Default     |
| ---------------- | ----------------- | ----------------------------------------------------------------- | -------------------------------------- | ----------- |
| `animateFirst`   | `animate-first`   | Anima na primeira renderização.                                   | `boolean`                              | `true`      |
| `currency`       | `currency`        |                                                                   | `string`                               | `"BRL"`     |
| `duration`       | `duration`        | Duração em milissegundos.                                         | `number`                               | `800`       |
| `format`         | `format`          | `currency` usa `currency`; `percent` espera fração (0,25 → 25 %). | `"currency" \| "decimal" \| "percent"` | `"decimal"` |
| `fractionDigits` | `fraction-digits` | Casas decimais. Padrão: as do formato (2 em moeda, 0 nos demais). | `number \| undefined`                  | `undefined` |
| `from`           | `from`            | Valor de partida da primeira animação.                            | `number`                               | `0`         |
| `locale`         | `locale`          |                                                                   | `string`                               | `"pt-BR"`   |
| `value`          | `value`           |                                                                   | `number`                               | `0`         |


## Shadow Parts

| Part      | Description        |
| --------- | ------------------ |
| `"value"` | O texto formatado. |


----------------------------------------------


