# argentina-utils

Validadores y utilidades argentinas para TypeScript y JavaScript.

- Sin dependencias de runtime.
- Funciones puras, sin estado global.
- ESM y CommonJS, con tipos incluidos.
- Node 18 o superior.

Incluye **CUIT/CUIL**, **DNI**, **CBU/CVU**, **patentes**, **número de chasis (VIN)**, **teléfonos**, **provincias**, **regiones** y **departamentos y partidos** (en `argentina-utils/geo`) y **localidades** (en `argentina-utils/geo/localidades`).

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

## Teléfonos

El número nacional tiene 10 dígitos (código de área y abonado) y empieza con `1`, `2` o `3`.

```ts
import { parsePhone, isValidPhone, formatPhone } from "argentina-utils";

parsePhone("011 15 1234-5678");
// { national: "1112345678", e164: "+5491112345678", type: "movil" }

parsePhone("(011) 4123-4567");
// { national: "1141234567", e164: "+541141234567", type: "desconocido" }

isValidPhone("4123-4567"); // false: falta el código de área
formatPhone("+5491112345678"); // "+54 9 1112345678"
```

Se quitan el `+54` o `0054`, el `9` de móvil (solo en formato internacional), el `0` de discado nacional y el `15`. El `15` se busca únicamente cuando quedan 12 dígitos, después de un código de área de 2, 3 o 4 dígitos.

`type` es `"movil"` si la entrada tiene el `9` o el `15`. Si no, es `"desconocido"`, porque no se puede saber si es móvil o fijo. El tipo `PhoneType` incluye `"fijo"`, pero esta versión nunca lo devuelve.

`formatPhone` no separa el código de área: su largo varía y la librería no tiene una tabla para saberlo.

Limitaciones:

- No se valida que el código de área exista ni que la línea esté en uso.
- No se admiten `0800` ni `0810`.
- Un código de país sin `+` ni `00` (`5491112345678`) se rechaza, igual que `(+54)`.
- La detección del `15` puede fallar:
  - `15 1234-5678`, un móvil sin código de área, se toma como el número nacional `1512345678`.
  - 12 dígitos mal escritos que tengan un `15` en esas posiciones pasan como un móvil.

## Provincias

Las 24 jurisdicciones (23 provincias y la Ciudad Autónoma de Buenos Aires), con sus códigos ISO 3166-2:AR e INDEC.

```ts
import {
  provincias,
  findProvincia,
  getProvincia,
  getProvinciaByIso,
  getProvinciaByIndec,
} from "argentina-utils";

provincias.length; // 24

findProvincia("cordoba");
// { nombre: "Córdoba", iso: "AR-X", isoLetter: "X", indec: "14", region: "PAMPEANA" }

findProvincia("CABA")?.nombre; // "Ciudad Autónoma de Buenos Aires"
getProvinciaByIso("AR-S")?.nombre; // "Santa Fe"
getProvinciaByIndec("06")?.iso; // "AR-B"

// getProvincia acepta ISO, letra, código INDEC, nombre o alias.
getProvincia("X")?.indec; // "14"
getProvincia("94")?.isoLetter; // "V"
```

- `findProvincia` no distingue tildes ni mayúsculas e ignora los puntos (`C.A.B.A.`). No acepta coincidencias parciales.
- Reconoce el nombre y el nombre completo que informa Georef, además de `CABA`, `Capital Federal`, `Ciudad de Buenos Aires` y `Tierra del Fuego`.
- `nombre` es el que informa Georef. Por ejemplo, `"Tierra del Fuego, Antártida e Islas del Atlántico Sur"`.
- La lista `provincias` y sus elementos están congelados.

## Regiones

Se usan las seis regiones estadísticas del INDEC, según la Tabla 1 de la [metodología del IPC Nacional](https://www.indec.gob.ar/ftp/cuadros/economia/metodologia_ipc_nacional_05_17.pdf). Otras fuentes, e incluso otras estadísticas, agrupan el país de otra forma.

| `Region` | Provincias |
|---|---|
| `GBA` | Ciudad Autónoma de Buenos Aires |
| `PAMPEANA` | Buenos Aires, Córdoba, Entre Ríos, La Pampa, Santa Fe |
| `NOA` | Catamarca, Jujuy, La Rioja, Salta, Santiago del Estero, Tucumán |
| `NEA` | Chaco, Corrientes, Formosa, Misiones |
| `CUYO` | Mendoza, San Juan, San Luis |
| `PATAGONIA` | Chubut, Neuquén, Río Negro, Santa Cruz, Tierra del Fuego |

> [!NOTE]
> Para el INDEC, la región Gran Buenos Aires incluye la Ciudad de Buenos Aires **y 24 partidos de la provincia de Buenos Aires**. Como las regiones se asignan por provincia, toda la provincia de Buenos Aires figura como `PAMPEANA`: la librería no indica qué partidos integran el Gran Buenos Aires.

```ts
import { getRegion, getProvinciasByRegion } from "argentina-utils";

getRegion("Mendoza"); // "CUYO"
getRegion("AR-B"); // "PAMPEANA"
getProvinciasByRegion("CUYO")?.map((p) => p.nombre); // ["Mendoza", "San Juan", "San Luis"]
```

## Departamentos y partidos

Se importan desde `argentina-utils/geo`, un punto de entrada separado: si solo usás `argentina-utils`, estos datos no se cargan.

En la provincia de Buenos Aires las divisiones se llaman **partidos**, en la Ciudad de Buenos Aires **comunas** y en el resto **departamentos**.

```ts
import { getDepartamentos, findDepartamento } from "argentina-utils/geo";

getDepartamentos("Tierra del Fuego")?.map((d) => d.nombre);
// ["Río Grande", "Tolhuin", "Ushuaia", "Islas del Atlántico Sur", "Antártida Argentina"]

findDepartamento("la matanza");
// [{ id: "06427", nombre: "La Matanza", tipo: "partido", provinciaIso: "AR-B" }]

findDepartamento("25 de Mayo")?.length; // 5: hay nombres repetidos
findDepartamento("General San Martín", "B"); // solo el de Buenos Aires
findDepartamento("Narnia"); // []
findDepartamento("Capital", "Narnia"); // null: la provincia no existe
```

- `id` es el código INDEC de 5 dígitos: 2 de la provincia y 3 del departamento.
- La provincia se puede indicar con un código, un nombre, un alias o un objeto `Provincia`.
- La búsqueda no distingue tildes ni mayúsculas, pero exige el nombre completo, sin el tipo: `"La Matanza"`, no `"Partido de La Matanza"` ni `"Matanza"`.
- Los nombres son los que informa Georef. Los datos pueden cambiar: `GEO_DATA_INFO.fechaGeneracion` indica cuándo se generaron.

## Localidades

Se importan desde `argentina-utils/geo/localidades`. Como es el conjunto de datos más grande, **se carga recién cuando se usa por primera vez**, con `import()`. Por eso las funciones son **asíncronas**.

```ts
import { findLocalidades, getLocalidad } from "argentina-utils/geo/localidades";

await findLocalidades("tolhuin");
// [{ id: "94011010", nombre: "Tolhuin", departamentoId: "94011", provinciaIso: "AR-V" }]

(await findLocalidades("San Pedro"))?.length; // 13: hay nombres repetidos
await findLocalidades("San Pedro", { provincia: "Buenos Aires" }); // solo la de Buenos Aires
await findLocalidades("San Pedro", { departamento: "86049" }); // por código de departamento

await getLocalidad("94011010"); // la localidad de Tolhuin
await getLocalidad("00000000"); // null
```

- Son las **localidades censales** del INDEC que publica Georef.
- **No incluyen barrios ni otras subdivisiones.** Por ejemplo, `"Palermo"` no aparece en la Ciudad de Buenos Aires, donde hay una entrada por comuna, como `"CABA - Comuna 1"`.
- La búsqueda no distingue tildes ni mayúsculas, pero exige el nombre completo, tal como figura en la fuente.
- El filtro `departamento` acepta un código de 5 dígitos o un objeto `Departamento`, no un nombre.
- Antártida Argentina (`94028`) no tiene localidades en la fuente.
- No hay coordenadas.

### Tamaño

El núcleo (`argentina-utils`) no carga departamentos ni localidades. `npm run check:size` controla estos máximos:

| Qué | Máximo |
|---|---|
| Núcleo, sin comprimir (ESM y CommonJS) | 20 kB |
| Paquete completo, comprimido | 150 kB |

## Fuentes de los datos

- Nombres y códigos de provincias, departamentos y localidades: [Servicio Georef – argentina.gob.ar/georef](https://www.argentina.gob.ar/georef), con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) ([condiciones de uso](https://www.argentina.gob.ar/georef/condiciones-de-uso-y-licencia)). **Los datos están modificados:** se seleccionan campos, se ordenan por código, se agrega la región y se quitan caracteres invisibles de los nombres de localidades. La licencia MIT cubre el código; estos datos conservan la suya.
- Regiones: INDEC, metodología del IPC Nacional.
- Los alias los define esta librería.

Los datos van incluidos en el paquete: la librería no hace pedidos de red. La constante `GEO_DATA_INFO` indica las fuentes, la licencia y la fecha de generación.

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
| Teléfono | Dígitos, `+` inicial y un par de paréntesis, con un espacio, guion o punto entre grupos | `+54 9 11 1234-5678`, `(011) 4123-4567` |

- En las funciones de CUIT/CUIL, DNI, CBU/CVU, patentes, chasis, teléfonos y provincias se ignoran los espacios y saltos de línea (`\n`, `\r`) del principio y del final, algo común al copiar y pegar.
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

### Teléfonos

| Función | Devuelve | Si la entrada no es válida |
|---|---|---|
| `isValidPhone(value)` | `boolean` | `false` |
| `parsePhone(value)` | `ParsedPhone` | `null` |
| `formatPhone(value)` | `string` | `null` |

### Provincias y regiones

| Función | Devuelve | Si no hay resultado |
|---|---|---|
| `findProvincia(text)` | `Provincia` | `null` |
| `getProvincia(codeOrName)` | `Provincia` | `null` |
| `getProvinciaByIso(code)` | `Provincia` | `null` |
| `getProvinciaByIndec(code)` | `Provincia` | `null` |
| `getRegion(provincia)` | `Region` | `null` |
| `getProvinciasByRegion(region)` | `Provincia[]` | `null` |

También se exportan las constantes `provincias` y `GEO_DATA_INFO`.

### Departamentos (`argentina-utils/geo`)

| Función | Devuelve | Si la entrada no es válida |
|---|---|---|
| `getDepartamentos(provincia)` | `Departamento[]` | `null` |
| `findDepartamento(text, provincia?)` | `Departamento[]`, vacío si no hay coincidencias | `null` |

Este punto de entrada también exporta `GEO_DATA_INFO`, y los tipos `Departamento` y `DepartamentoTipo`.

### Localidades (`argentina-utils/geo/localidades`)

| Función | Devuelve | Si la entrada no es válida |
|---|---|---|
| `findLocalidades(text, filters?)` | `Promise<Localidad[] \| null>`, vacío si no hay coincidencias | `null` |
| `getLocalidad(id)` | `Promise<Localidad \| null>` | `null` (también si no existe) |

Este punto de entrada también exporta `GEO_DATA_INFO`, y los tipos `Localidad` y `LocalidadFilters`.

### Utilidades

Son funciones de bajo nivel: no validan ninguno de los datos anteriores.

| Función | Qué hace | Si no puede procesar la entrada |
|---|---|---|
| `trimEdges(value)` | Quita espacios, `\n` y `\r` de los extremos | `null` si no es un string |
| `isOnlyDigits(value)` | Indica si es un texto no vacío formado solo por dígitos del `0` al `9` | `false` |
| `stripSeparators(value)` | Quita todos los espacios, guiones y puntos, y conserva el resto | `null` si no es un string |
| `weightedSum(digits, weights)` | Suma cada dígito multiplicado por el peso de su posición | `null` si `digits` no son solo dígitos, `weights` no es un array o sus largos difieren |

### Tipos

También se exportan `ParsedCuit`, `CuitKind`, `Gender`, `ParsedCbu`, `ParsedPatente`, `PatenteFormat`, `VehicleType`, `VinOptions`, `ParsedPhone`, `PhoneType`, `Provincia` y `Region`.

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

type PhoneType = "movil" | "fijo" | "desconocido";
type Region = "GBA" | "NOA" | "NEA" | "CUYO" | "PAMPEANA" | "PATAGONIA";

interface ParsedPhone {
  national: string;
  e164: string;
  type: PhoneType;
}

interface Provincia {
  nombre: string;
  iso: string;
  isoLetter: string;
  indec: string;
  region: Region;
}
```

## Desarrollo

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run check:size
```

Para regenerar los datos geográficos (requiere Node 22.18 o superior y acceso a la red):

```bash
npm run build:geo
```

## Licencia

[MIT](LICENSE)
