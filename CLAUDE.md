# argentina-utils — brief del proyecto

Librería TypeScript, sin dependencias, con validadores y utilidades argentinas.
Este archivo es el contexto para el agente: leelo completo antes de escribir código.

## Reglas generales

- TypeScript estricto, ESM + CJS (build con `tsup`), Node >= 18, tests con `vitest`.
- Cero dependencias de runtime. Solo funciones puras, sin estado global.
- Las entradas inválidas devuelven `null` o `false`; las funciones no lanzan errores por una entrada inválida.
- Identificadores de la API en inglés (`isValidCuit`), comentarios y README en español.
- Los inputs son `string` (los números pierden ceros a la izquierda). Cada módulo acepta solo los separadores que tienen sentido en su formato y en su lugar (no en cualquier posición), y NO acepta letras ni otros símbolos salvo que el formato los requiera. El detalle está en el README.
- Tests table-driven: casos válidos, inválidos y bordes para cada función.
- Escribir desde el algoritmo público. No copiar código de ningún proyecto del trabajo.
- Importante en el README: validar el formato y el dígito verificador NO prueba que la persona, empresa o cuenta exista. Eso requiere consultar el padrón de ARCA (ex AFIP) u otra fuente con credenciales, y queda fuera de alcance.

## Estructura

```
src/
  utils.ts        trimEdges, isOnlyDigits, stripSeparators, weightedSum
  search.ts       clave de búsqueda sin tildes (interno)
  cuit.ts  dni.ts  cbu.ts  patente.ts  vin.ts  telefono.ts
  provincias.ts   regiones.ts
  index.ts        entrada `argentina-utils` (núcleo)
  geo/
    index.ts          entrada `argentina-utils/geo`
    departamentos.ts
    localidades.ts    entrada `argentina-utils/geo/localidades`
  data/           archivos generados, no editar a mano
scripts/
  build-geo.ts    genera `src/data/` (`npm run build:geo`, Node >= 22.18)
  check-size.mjs  presupuesto de tamaño (`npm run check:size`)
tests/            un archivo por módulo
.github/workflows/ci.yml        typecheck + test + build + check:size, matriz Node 18/20/22
.github/workflows/publish.yml   publica en npm al subir un tag `v*`
```

## Módulos y algoritmos

### CUIT / CUIL (`cuit.ts`) — versión 0.1

- 11 dígitos: prefijo (2) + DNI/número (8) + dígito verificador (1). Formato: `XX-XXXXXXXX-X`.
- Dígito verificador: pesos `[5,4,3,2,7,6,5,4,3,2]` sobre los primeros 10 dígitos. `suma = Σ dígito*peso`, `r = 11 - (suma % 11)`. Si `r === 11` → 0. Si `r === 10` → no existe dígito válido para ese número (se debe reasignar el prefijo al generarlo, ver abajo).
- Prefijos válidos: personas `20, 23, 24, 27`; empresas `30, 33, 34`. `20` suele ser masculino y `27` femenino; `23`/`24` se usan cuando hay colisiones.
- Generar desde DNI y género (`M`/`F`): prefijo 20 (M) o 27 (F), calcular el dígito. Si da 10, usar prefijo 23 con dígito 9 (M) o 4 (F).
- API: `isValidCuit(v)`, `formatCuit(v)`, `parseCuit(v)` → `{ prefix, number, checkDigit, kind: "persona" | "empresa", formatted } | null`, `cuitFromDni(dni, gender)`.
- Vector de prueba: `20-12345678-6` es válido (suma 148, 148 % 11 = 5, 11 - 5 = 6). Cambiando el último dígito debe fallar.

### DNI (`dni.ts`) — versión 0.1

- No tiene dígito verificador: solo se valida el formato. 7 u 8 dígitos, valor >= 1.000.000.
- API: `isValidDni(v)`, `formatDni(v)` → `12.345.678`, `normalizeDni(v)`.

### CBU / CVU (`cbu.ts`) — versión 0.2

- 22 dígitos en dos bloques: primeros 8 (banco 3, sucursal 4, verificador 1) y últimos 14 (cuenta 13, verificador 1). El CVU tiene la misma estructura.
- Verificador del bloque 1: pesos `[7,1,3,9,7,1,3]` sobre los primeros 7 dígitos. Verificador del bloque 2: pesos `[3,9,7,1,3,9,7,1,3,9,7,1,3]` sobre los primeros 13 dígitos del bloque. En ambos: `(10 - (suma % 10)) % 10`.
- API: `isValidCbu(v)`, `parseCbu(v)` → `{ bankCode, branchCode, accountNumber } | null`.
- Vector de prueba (calculado a mano, pasa ambos bloques): `0170099220000067797370`. **Antes de publicar, probar también con un CBU real tuyo.**
- No incluir tabla de nombres de bancos salvo que la verifiques contra la fuente oficial del BCRA.

### Patentes (`patente.ts`) — versión 0.2

- Formatos: auto viejo `ABC123`, auto Mercosur `AB123CD`, moto vieja `123ABC`, moto Mercosur `A123BCD`.
- Normalizar a mayúsculas y quitar espacios/guiones. Se admiten solo entre los grupos de letras y números.
- API: `isValidPatente(v)`, `parsePatente(v)` → `{ plate, format: "vieja" | "mercosur", vehicle: "auto" | "moto" } | null`.

### Número de chasis / VIN (`vin.ts`) — versión 0.2

- 17 caracteres alfanuméricos, sin `I`, `O` ni `Q`.
- El dígito verificador (posición 9) es obligatorio en Norteamérica, pero no es un estándar mundial y muchos vehículos que circulan en Argentina no lo cumplen: solo se revisa con `requireCheckDigit: true`, y el README lo aclara.
- API: `isValidVin(v, options?)`, `normalizeVin(v, options?)`.
- No decodificar fabricante, país ni año sin tablas verificadas.

### Teléfonos (`telefono.ts`) — versión 0.3

- Número nacional significativo: 10 dígitos (código de área + abonado), el primero en 1, 2 o 3.
- Aceptar variantes: `+54 9 11 1234-5678`, `011 15 1234-5678`, `(011) 4123-4567`, `1112345678`.
- Quitar `+54`/`0054`, el `9` de móvil (solo en formato internacional), el `0` de discado nacional y el `15`. Para el `15`: si quedan 12 dígitos, buscar `15` justo después del código de área (posición 2, 3 o 4).
- Salida: `{ national: "1112345678", e164: "+5491112345678" | "+541112345678", type: "movil" | "fijo" | "desconocido" }`. Si el input no trae `9` ni `15` no se puede saber si es móvil o fijo: devolver `"desconocido"`.
- API: `parsePhone(v)`, `isValidPhone(v)`, `formatPhone(v)` → `+54 9 1112345678` (sin separar el código de área, porque no hay tabla de largos). `"fijo"` está en el tipo, pero hoy nunca se devuelve.
- Documentar las limitaciones: no valida que el código de área exista, no cubre `0800`/`0810`, y la heurística del `15` puede fallar en casos ambiguos.

### Provincias (`provincias.ts`) — versión 0.3.0

- 24 jurisdicciones con código ISO 3166-2:AR (`AR-X`) y código INDEC de 2 dígitos, generadas desde Georef.
- API: `provincias` (lista congelada), `findProvincia(texto)` (tolerante a tildes, mayúsculas y alias), `getProvincia(codigoONombre)`, `getProvinciaByIso(code)`, `getProvinciaByIndec(code)`.

### Regiones (`regiones.ts`) — versión 0.3.0

- Regiones del INDEC según la Tabla 1 de la metodología del IPC Nacional: `GBA`, `NOA`, `NEA`, `CUYO`, `PAMPEANA`, `PATAGONIA`. La asignación está en `scripts/build-geo.ts`.
- Se asignan por provincia: Buenos Aires es `PAMPEANA`. No se distinguen los 24 partidos del GBA.
- API: `getRegion(provincia)`, `getProvinciasByRegion(region)`.

### Departamentos y partidos (`geo/departamentos.ts`) — versión 0.3.1

- En Buenos Aires son partidos, en CABA comunas y en el resto departamentos. Id INDEC de 5 dígitos.
- API: `getDepartamentos(provincia)`, `findDepartamento(texto, provincia?)` → arreglo (hay nombres repetidos).

### Localidades (`geo/localidades.ts`) — versión 0.3.2

- Se usa el listado `localidades-censales` de Georef: el listado `localidades` no incluía entradas como Tolhuin. A cambio, no hay barrios ni otras subdivisiones. Sin coordenadas.
- Carga diferida con `import()`, así que la API es asíncrona: `findLocalidades(texto, { provincia?, departamento? })`, `getLocalidad(id)`.

## Datos geográficos

- Los datos NO se escriben de memoria: se generan con `scripts/build-geo.ts` desde una fuente oficial (Georef). En runtime no hay pedidos de red.
- Los datos de Georef son CC BY 4.0: citar la fuente en el README e indicar las modificaciones. `GEO_DATA_INFO` guarda fuentes, licencia y fecha de generación.
- Los tests de integridad fijan las cantidades de la fuente. Si cambian al regenerar, revisar la fuente antes de actualizarlos.
- Presupuesto de tamaño: núcleo hasta 20 kB y paquete comprimido hasta 150 kB.

## Orden de trabajo

1. Scaffold (package.json, tsconfig, tsup, vitest, CI) y `utils.ts`.
2. `cuit.ts` + `dni.ts` con tests completos. Primer release 0.1.0.
3. `cbu.ts` + `patente.ts`. Release 0.2.0.
4. `telefono.ts` + `provincias.ts` + `regiones.ts`. Release 0.3.0.
5. Departamentos y partidos. Release 0.3.1.
6. Localidades. Release 0.3.2.

Todos esos releases están publicados (el VIN salió en la 0.2.0). El README tiene que mantener los ejemplos de uso, la tabla de funciones y la aclaración sobre validación vs. existencia.

## Publicación

- El paquete es `argentina-utils` y el repositorio de GitHub es `AngelCufre/argentina-utils` (público). npm rechazó nombres anteriores del paquete por parecerse demasiado a otros existentes.
- Licencia MIT para el código. `npm publish --provenance` desde GitHub Actions, con trusted publishing (sin token). La provenance requiere que el repo sea público y que `repository.url` coincida con él.

Antes de cada release:

1. `npm run typecheck`, `npm test`, `npm run build`, `npm run check:size`, `npm pack --dry-run`.
2. `npx @arethetypeswrong/cli <tarball>` sin problemas.
3. Instalar el tarball en una carpeta de prueba y usarlo desde ESM y CommonJS, incluidos los subpaths.
4. Actualizar el README y el CHANGELOG, y subir la versión.

Después: commit, push, esperar el CI en verde y subir el tag `vX.Y.Z`. npm puede tardar unos minutos en dejar instalar la versión nueva. Probarla instalada desde npm y crear el release en GitHub.
