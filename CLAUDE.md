# argentina-utils — brief del proyecto

Librería TypeScript, sin dependencias, con validadores y utilidades argentinas.
Este archivo es el contexto para el agente: leelo completo antes de escribir código.

## Reglas generales

- TypeScript estricto, ESM + CJS (build con `tsup`), Node >= 18, tests con `vitest`.
- Cero dependencias de runtime. Solo funciones puras, sin estado global.
- Identificadores de la API en inglés (`isValidCuit`), comentarios y README en español.
- Los inputs son `string` (los números pierden ceros a la izquierda). Se aceptan separadores comunes (espacios, guiones, puntos) pero NO letras ni otros símbolos.
- Tests table-driven: casos válidos, inválidos y bordes para cada función.
- Escribir desde el algoritmo público. No copiar código de ningún proyecto del trabajo.
- Importante en el README: validar el formato y el dígito verificador NO prueba que la persona, empresa o cuenta exista. Eso requiere consultar el padrón de ARCA (ex AFIP) u otra fuente con credenciales, y queda fuera de alcance.

## Estructura sugerida

```
src/
  utils.ts        onlyDigits, stripSeparators, weightedSum
  cuit.ts
  dni.ts
  cbu.ts
  patente.ts
  telefono.ts
  provincias.ts
  index.ts        reexporta todo
tests/            un archivo por módulo
.github/workflows/ci.yml   typecheck + test + build, matriz Node 18/20/22
```

## Módulos y algoritmos

### CUIT / CUIL (`cuit.ts`) — versión 0.1

- 11 dígitos: prefijo (2) + DNI/número (8) + dígito verificador (1). Formato: `XX-XXXXXXXX-X`.
- Dígito verificador: pesos `[5,4,3,2,7,6,5,4,3,2]` sobre los primeros 10 dígitos. `suma = Σ dígito*peso`, `r = 11 - (suma % 11)`. Si `r === 11` → 0. Si `r === 10` → no existe dígito válido para ese número (se debe reasignar el prefijo al generarlo, ver abajo).
- Prefijos válidos: personas `20, 23, 24, 27`; empresas `30, 33, 34`. `20` suele ser masculino y `27` femenino; `23`/`24` se usan cuando hay colisiones.
- Generar desde DNI y género (`M`/`F`): prefijo 20 (M) o 27 (F), calcular el dígito. Si da 10, usar prefijo 23 con dígito 9 (M) o 4 (F).
- API: `isValidCuit(v)`, `formatCuit(v)`, `parseCuit(v)` → `{ prefix, dni, checkDigit, kind: "persona" | "empresa", formatted } | null`, `cuitFromDni(dni, gender)`.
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
- Normalizar a mayúsculas y quitar espacios/guiones.
- API: `isValidPatente(v)`, `parsePatente(v)` → `{ plate, format, vehicle: "auto" | "moto" } | null`.

### Teléfonos (`telefono.ts`) — versión 0.3

- Número nacional significativo: 10 dígitos (código de área + abonado), el primero en 1, 2 o 3.
- Aceptar variantes: `+54 9 11 1234-5678`, `011 15 1234-5678`, `(011) 4123-4567`, `1112345678`.
- Quitar `+54`/`0054`, el `9` de móvil (solo en formato internacional), el `0` de discado nacional y el `15`. Para el `15`: si quedan 12 dígitos, buscar `15` justo después del código de área (posición 2, 3 o 4).
- Salida: `{ national: "1112345678", e164: "+5491112345678" | "+541112345678", type: "movil" | "fijo" | "desconocido" }`. Si el input no trae `9` ni `15` no se puede saber si es móvil o fijo: devolver `"desconocido"`.
- Documentar las limitaciones: no valida que el código de área exista, no cubre `0800`/`0810`, y la heurística del `15` puede fallar en casos ambiguos.

### Provincias (`provincias.ts`) — versión 0.3

- 24 jurisdicciones con código ISO 3166-2:AR: `C` CABA, `B` Buenos Aires, `K` Catamarca, `H` Chaco, `U` Chubut, `X` Córdoba, `W` Corrientes, `E` Entre Ríos, `P` Formosa, `Y` Jujuy, `L` La Pampa, `F` La Rioja, `M` Mendoza, `N` Misiones, `Q` Neuquén, `R` Río Negro, `A` Salta, `J` San Juan, `D` San Luis, `Z` Santa Cruz, `S` Santa Fe, `G` Santiago del Estero, `V` Tierra del Fuego, `T` Tucumán.
- API: lista exportada y `findProvincia(texto)` tolerante a tildes y mayúsculas.

## Orden de trabajo

1. Scaffold (package.json, tsconfig, tsup, vitest, CI) y `utils.ts`.
2. `cuit.ts` + `dni.ts` con tests completos. Primer release 0.1.0.
3. `cbu.ts` + `patente.ts`. Release 0.2.0.
4. `telefono.ts` + `provincias.ts`. Release 0.3.0.
5. README con ejemplos de uso, tabla de funciones y la aclaración sobre validación vs. existencia.

## Publicación

- Nombre `argentina-utils`: verificar con `npm view argentina-utils` antes de la primera publicación. npm rechazó los nombres anteriores por parecerse demasiado a paquetes existentes. El repositorio de GitHub se llama `ar-kit`.
- `npm publish --provenance` desde GitHub Actions, con licencia MIT.
