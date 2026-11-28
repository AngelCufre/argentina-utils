# argentina-utils

Validadores y utilidades argentinas para TypeScript y JavaScript.

- Sin dependencias de runtime.
- Funciones puras, sin estado global.
- ESM y CommonJS, con tipos incluidos.
- Node 18 o superior.

Incluye **CUIT/CUIL**, **DNI**, **CBU/CVU**, **patentes** y **número de chasis (VIN)**.

> [!IMPORTANT]
> **Validar no prueba que algo exista.** `argentina-utils` revisa el formato y, según el dato, también el prefijo (CUIT/CUIL) y los dígitos verificadores (CUIT/CUIL y CBU/CVU). Un resultado válido **no prueba que la persona, la empresa, la cuenta o el vehículo existan**, ni que el dato le pertenezca a alguien en particular. Para eso hay que consultar el padrón de ARCA (ex AFIP) u otra fuente con credenciales, y eso queda fuera del alcance de esta librería.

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

## CBU / CVU

El CVU tiene la misma estructura que el CBU, así que las mismas funciones sirven para los dos.

```ts
import { isValidCbu, parseCbu } from "argentina-utils";

isValidCbu("0170099220000067797370"); // true
isValidCbu("01700992 20000067797370"); // true
isValidCbu("01700992-20000067797370"); // true
isValidCbu("0170099220000067797371"); // false: dígito verificador incorrecto

parseCbu("0170099220000067797370");
// {
//   bankCode: "017",
//   branchCode: "0099",
//   accountNumber: "2000006779737"
// }
```

Son 22 dígitos en dos bloques: el primero, de 8, tiene el banco (3), la sucursal (4) y un dígito verificador; el segundo, de 14, tiene la cuenta (13) y otro dígito verificador. `parseCbu` devuelve las tres partes sin los verificadores.

Limitaciones:

- Solo se revisan el formato y los dos dígitos verificadores. No se comprueba que el banco o la sucursal existan, por lo que una cadena de 22 ceros se considera válida.
- No distingue entre CBU y CVU.
- No incluye nombres de bancos.

## Patentes

Solo se valida el formato: no hay dígito verificador.

```ts
import { isValidPatente, parsePatente } from "argentina-utils";

isValidPatente("AB 123 CD"); // true
isValidPatente("abc-123"); // true
isValidPatente("AB-C123"); // false: separador fuera de lugar

parsePatente("ab 123 cd");
// { plate: "AB123CD", format: "mercosur", vehicle: "auto" }
```

| Formato | `vehicle` | `format` |
|---|---|---|
| `ABC123` | `"auto"` | `"vieja"` |
| `AB123CD` | `"auto"` | `"mercosur"` |
| `123ABC` | `"moto"` | `"vieja"` |
| `A123BCD` | `"moto"` | `"mercosur"` |

`plate` se devuelve en mayúsculas y sin separadores. Solo se reconocen estos cuatro formatos y las letras de la `A` a la `Z` (sin `Ñ` ni tildes).

## Número de chasis (VIN)

Por defecto **solo se valida el formato**: 17 letras o números, sin las letras `I`, `O` ni `Q`.

```ts
import { isValidVin, normalizeVin } from "argentina-utils";

isValidVin("1M8GDM9AXKP042788"); // true
isValidVin("1M8GDM9AXKPO42788"); // false: contiene la letra O
normalizeVin("1m8gdm9axkp042788"); // "1M8GDM9AXKP042788"
```

### Dígito verificador (opcional)

La posición 9 puede ser un dígito verificador (`0` a `9` o `X`). Es obligatorio en los vehículos de Norteamérica, pero **no es un estándar mundial y muchos vehículos que circulan en Argentina no lo cumplen**. Por eso no se revisa, salvo que lo pidas:

```ts
isValidVin("1M8GDM9A0KP042788"); // true: el formato es correcto
isValidVin("1M8GDM9A0KP042788", { requireCheckDigit: true }); // false
isValidVin("1M8GDM9AXKP042788", { requireCheckDigit: true }); // true
```

> [!WARNING]
> No uses `requireCheckDigit` para rechazar vehículos en general: podrías descartar números de chasis reales. Usalo solo si sabés que el vehículo tiene que cumplir esa norma.

Otras limitaciones:

- Los números de chasis que no tienen 17 caracteres, comunes en vehículos antiguos, se consideran inválidos.
- No se decodifican el fabricante, el país ni el año.
- Un formato válido no prueba que el vehículo exista: por ejemplo, 17 ceros también pasan.

## Formatos de entrada

Las entradas son strings, porque los números pierden los ceros a la izquierda.

| Dato | Se acepta | Ejemplos |
|---|---|---|
| CUIT/CUIL | 11 dígitos juntos | `20123456786` |
| CUIT/CUIL | `XX-XXXXXXXX-X`, con guiones | `20-12345678-6` |
| CUIT/CUIL | `XX XXXXXXXX X`, con espacios | `20 12345678 6` |
| DNI | 7 u 8 dígitos juntos | `1234567`, `12345678` |
| DNI | Con puntos de miles | `1.234.567`, `12.345.678` |
| CBU/CVU | 22 dígitos juntos | `0170099220000067797370` |
| CBU/CVU | Bloques de 8 y 14, con un guion o un espacio | `01700992-20000067797370` |
| Patente | Letras y números juntos, en mayúsculas o minúsculas | `AB123CD`, `abc123` |
| Patente | Con un espacio o un guion entre grupos de letras y números | `AB 123 CD`, `ABC-123` |
| Chasis (VIN) | 17 caracteres juntos, en mayúsculas o minúsculas | `1M8GDM9AXKP042788` |

- En las funciones de CUIT/CUIL, DNI, CBU/CVU, patentes y chasis se ignoran los espacios y saltos de línea (`\n`, `\r`) del principio y del final, algo común al copiar y pegar.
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

### CBU / CVU

| Función | Devuelve | Si la entrada no es válida |
|---|---|---|
| `isValidCbu(value)` | `boolean` | `false` |
| `parseCbu(value)` | `ParsedCbu` | `null` |

### Patentes

| Función | Devuelve | Si la entrada no es válida |
|---|---|---|
| `isValidPatente(value)` | `boolean` | `false` |
| `parsePatente(value)` | `ParsedPatente` | `null` |

### Número de chasis (VIN)

| Función | Devuelve | Si la entrada no es válida |
|---|---|---|
| `isValidVin(value, options?)` | `boolean` | `false` |
| `normalizeVin(value, options?)` | `string` en mayúsculas | `null` |

### Utilidades

Son funciones de bajo nivel: no validan ninguno de los datos anteriores.

| Función | Qué hace | Si no puede procesar la entrada |
|---|---|---|
| `trimEdges(value)` | Quita espacios, `\n` y `\r` de los extremos | `null` si no es un string |
| `isOnlyDigits(value)` | Indica si es un texto no vacío formado solo por dígitos del `0` al `9` | `false` |
| `stripSeparators(value)` | Quita todos los espacios, guiones y puntos, y conserva el resto | `null` si no es un string |
| `weightedSum(digits, weights)` | Suma cada dígito multiplicado por el peso de su posición | `null` si `digits` no son solo dígitos, `weights` no es un array o sus largos difieren |

### Tipos

También se exportan `ParsedCuit`, `CuitKind`, `Gender`, `ParsedCbu`, `ParsedPatente`, `PatenteFormat`, `VehicleType` y `VinOptions`.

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

type PatenteFormat = "vieja" | "mercosur";
type VehicleType = "auto" | "moto";

interface ParsedCbu {
  bankCode: string;
  branchCode: string;
  accountNumber: string;
}

interface ParsedPatente {
  plate: string;
  format: PatenteFormat;
  vehicle: VehicleType;
}

interface VinOptions {
  requireCheckDigit?: boolean;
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
