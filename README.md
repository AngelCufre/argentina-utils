# argentina-utils

Validadores y utilidades argentinas para TypeScript y JavaScript.

- Sin dependencias de runtime.
- Funciones puras, sin estado global.
- ESM y CommonJS, con tipos incluidos.
- Node 18 o superior.

La versión 0.1 incluye **CUIT/CUIL** y **DNI**.

> [!IMPORTANT]
> **Validar no prueba que algo exista.** `argentina-utils` revisa el formato y, en el CUIT/CUIL, también el prefijo y el dígito verificador. Un resultado válido **no prueba que la persona o la empresa exista**, ni que el número le pertenezca a alguien en particular. Para eso hay que consultar el padrón de ARCA (ex AFIP) u otra fuente con credenciales, y eso queda fuera del alcance de esta librería.

## Instalación

```bash
npm install argentina-utils
```

## Uso

```ts
import { isValidCuit, formatDni } from "argentina-utils";

isValidCuit("20-12345678-6"); // true
formatDni("12345678"); // "12.345.678"
```

Con CommonJS:

```js
const { isValidCuit } = require("argentina-utils");
```

Los números de los ejemplos se eligieron solo para ilustrar el formato y el cálculo.

## CUIT / CUIL

Las mismas funciones sirven para CUIT y CUIL.

```ts
import { isValidCuit, formatCuit, parseCuit, cuitFromDni } from "argentina-utils";

isValidCuit("20123456786"); // true
isValidCuit("20-12345678-6"); // true
isValidCuit("20 12345678 6"); // true
isValidCuit("20-12345678-5"); // false: dígito verificador incorrecto
isValidCuit("20.12345678.6"); // false: formato no aceptado

formatCuit("20123456786"); // "20-12345678-6"
formatCuit("20-12345678-5"); // null

parseCuit("30123456781");
// {
//   prefix: "30",
//   number: "12345678",
//   checkDigit: 1,
//   kind: "empresa",
//   formatted: "30-12345678-1"
// }

cuitFromDni("12345678", "M"); // "20123456786"
cuitFromDni("12345678", "F"); // "27123456780"
cuitFromDni("1234567", "M"); // "20012345675": completa el DNI con un cero
cuitFromDni("12345676", "M"); // "23123456769": usa el prefijo 23
```

`number` son los 8 dígitos centrales, con ceros a la izquierda. En las personas corresponde al DNI.

### Prefijos aceptados

| Prefijos | `kind` |
|---|---|
| `20`, `23`, `24`, `27` | `"persona"` |
| `30`, `33`, `34` | `"empresa"` |

### Sobre `cuitFromDni`

Recibe el DNI y el género (`"M"` o `"F"`, en mayúscula) y devuelve 11 dígitos sin guiones. Usa el prefijo `20` para `M` y `27` para `F`. Si para ese número no existe un dígito verificador válido, usa el prefijo `23` con dígito `9` (`M`) o `4` (`F`).

El resultado es el que surge del algoritmo y **puede no coincidir con el CUIT/CUIL asignado realmente**, por ejemplo cuando se asignó otro prefijo por una colisión.

## DNI

El DNI no tiene dígito verificador, así que solo se valida el formato: 7 u 8 dígitos, con un valor de 1.000.000 o más.

```ts
import { isValidDni, formatDni, normalizeDni } from "argentina-utils";

isValidDni("12345678"); // true
isValidDni("12.345.678"); // true
isValidDni("12 345 678"); // false: formato no aceptado
isValidDni("999999"); // false

formatDni("1234567"); // "1.234.567"
normalizeDni("12.345.678"); // "12345678"
normalizeDni("01.234.567"); // "1234567": quita el cero inicial
```

## Formatos de entrada

Las entradas son strings, porque los números pierden los ceros a la izquierda.

| Dato | Se acepta | Ejemplos |
|---|---|---|
| CUIT/CUIL | 11 dígitos juntos | `20123456786` |
| CUIT/CUIL | `XX-XXXXXXXX-X`, con guiones | `20-12345678-6` |
| CUIT/CUIL | `XX XXXXXXXX X`, con espacios | `20 12345678 6` |
| DNI | 7 u 8 dígitos juntos | `1234567`, `12345678` |
| DNI | Con puntos de miles | `1.234.567`, `12.345.678` |

- En las funciones de CUIT/CUIL y DNI se ignoran los espacios y saltos de línea (`\n`, `\r`) del principio y del final, algo común al copiar y pegar.
- Se rechazan las letras, otros símbolos, los separadores fuera de lugar, la mezcla de guiones y espacios, los tabs y los saltos de línea en el medio.

Si desde JavaScript llega un valor que no es un string, las funciones no lanzan un error: devuelven `false` o `null`.

## Funciones

### CUIT / CUIL

| Función | Devuelve | Si la entrada no es válida |
|---|---|---|
| `isValidCuit(value)` | `boolean` | `false` |
| `formatCuit(value)` | `string` con formato `XX-XXXXXXXX-X` | `null` |
| `parseCuit(value)` | `ParsedCuit` | `null` |
| `cuitFromDni(dni, gender)` | `string` de 11 dígitos | `null` |

### DNI

| Función | Devuelve | Si la entrada no es válida |
|---|---|---|
| `isValidDni(value)` | `boolean` | `false` |
| `formatDni(value)` | `string` con puntos de miles | `null` |
| `normalizeDni(value)` | `string` sin puntos ni ceros a la izquierda | `null` |

### Utilidades

Son funciones de bajo nivel: no validan un CUIT ni un DNI.

| Función | Qué hace | Si no puede procesar la entrada |
|---|---|---|
| `trimEdges(value)` | Quita espacios, `\n` y `\r` de los extremos | `null` si no es un string |
| `isOnlyDigits(value)` | Indica si es un texto no vacío formado solo por dígitos del `0` al `9` | `false` |
| `stripSeparators(value)` | Quita todos los espacios, guiones y puntos, y conserva el resto | `null` si no es un string |
| `weightedSum(digits, weights)` | Suma cada dígito multiplicado por el peso de su posición | `null` si `digits` no son solo dígitos, `weights` no es un array o sus largos difieren |

### Tipos

También se exportan `ParsedCuit`, `CuitKind` y `Gender`.

```ts
type CuitKind = "persona" | "empresa";
type Gender = "M" | "F";

interface ParsedCuit {
  prefix: string;
  number: string;
  checkDigit: number;
  kind: CuitKind;
  formatted: string;
}
```

## Desarrollo

```bash
npm ci
npm run typecheck
npm test
npm run build
```

## Licencia

[MIT](LICENSE)
