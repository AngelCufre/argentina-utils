/**
 * Genera los archivos de `src/data/` (provincias, departamentos y localidades) desde la API Georef.
 * Uso: `npm run build:geo` (requiere Node 22.18 o superior y acceso a la red).
 * Es una herramienta de desarrollo: la librería no hace pedidos de red.
 */
import { writeFile } from "node:fs/promises";

const GEOREF_URL =
  "https://apis.datos.gob.ar/georef/api/v2.1/provincias?campos=id,nombre,nombre_completo,iso_id&max=100";
const DEPARTMENTS_URL =
  "https://apis.datos.gob.ar/georef/api/v2.1/departamentos?campos=id,nombre,categoria,provincia.id&max=5000";
// Se usa el listado censal: el de `/localidades` no incluye localidades como Tolhuin.
const LOCALITIES_URL =
  "https://apis.datos.gob.ar/georef/api/v2.1/localidades-censales?campos=id,nombre,departamento.id&max=5000";
const REGIONS_URL = "https://www.indec.gob.ar/ftp/cuadros/economia/metodologia_ipc_nacional_05_17.pdf";
const OUTPUT = new URL("../src/data/provincias.ts", import.meta.url);
const DEPARTMENTS_OUTPUT = new URL("../src/data/departamentos.ts", import.meta.url);
const LOCALITIES_OUTPUT = new URL("../src/data/localidades.ts", import.meta.url);

// Georef no informa regiones. Se transcriben de la Tabla 1 de la metodología del
// IPC Nacional del INDEC (REGIONS_URL), usando códigos de provincia. En esa tabla,
// la Ciudad de Buenos Aires y 24 partidos forman GBA, y el resto de la provincia
// de Buenos Aires integra la región Pampeana.
const REGIONS: Readonly<Record<string, readonly string[]>> = {
  GBA: ["02"],
  CUYO: ["50", "70", "74"],
  NEA: ["18", "54", "22", "34"],
  NOA: ["10", "38", "46", "66", "86", "90"],
  PAMPEANA: ["06", "14", "30", "42", "82"],
  PATAGONIA: ["26", "58", "62", "78", "94"],
};

interface GeorefProvincia {
  id: string;
  nombre: string;
  nombre_completo: string;
  iso_id: string;
}

interface GeorefDepartamento {
  id: string;
  nombre: string;
  categoria: string;
  provincia: { id: string };
}

interface GeorefLocalidad {
  id: string;
  nombre: string;
  departamento: { id: string };
}

const TYPE_BY_CATEGORY: ReadonlyMap<string, string> = new Map([
  ["Departamento", "departamento"],
  ["Partido", "partido"],
  ["Comuna", "comuna"],
]);

function check(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const HEADER = `// Archivo generado por scripts/build-geo.ts. No editar a mano.
// Datos de Georef (CC BY 4.0), modificados:`;

const response = await fetch(GEOREF_URL);
check(response.ok, `Georef respondió HTTP ${response.status}`);
const { provincias, total } = (await response.json()) as {
  provincias: GeorefProvincia[];
  total: number;
};
check(total === 24 && provincias.length === 24, `Se esperaban 24 provincias y llegaron ${total}`);

const regionById = new Map(
  Object.entries(REGIONS).flatMap(([region, ids]) => ids.map((id) => [id, region] as const)),
);
check(regionById.size === 24, "La tabla de regiones no cubre 24 provincias distintas");

const rows = [...provincias]
  .sort((a, b) => a.id.localeCompare(b.id))
  .map(({ id, nombre, nombre_completo, iso_id }) => {
    const region = regionById.get(id);
    check(/^[0-9]{2}$/.test(id), `Código INDEC inesperado: ${id}`);
    check(/^AR-[A-Z]$/.test(iso_id), `Código ISO inesperado: ${iso_id}`);
    check(Boolean(nombre && nombre_completo), `Faltan nombres en ${id}`);
    check(region !== undefined, `Provincia sin región: ${id}`);
    return { nombre, nombreCompleto: nombre_completo, iso: iso_id, indec: id, region };
  });

for (const key of ["nombre", "iso", "indec"] as const) {
  check(new Set(rows.map((row) => row[key])).size === 24, `Hay valores de ${key} repetidos`);
}

const departmentsResponse = await fetch(DEPARTMENTS_URL);
check(departmentsResponse.ok, `Georef respondió HTTP ${departmentsResponse.status}`);
const departments = (await departmentsResponse.json()) as {
  departamentos: GeorefDepartamento[];
  total: number;
};
check(departments.total > 0, "Georef no devolvió departamentos");
check(
  departments.departamentos.length === departments.total,
  `La respuesta está incompleta: ${departments.departamentos.length} de ${departments.total}`,
);

const provinceIds = new Set(rows.map((row) => row.indec));
const departmentRows = [...departments.departamentos]
  .sort((a, b) => a.id.localeCompare(b.id))
  .map(({ id, nombre, categoria, provincia }) => {
    const tipo = TYPE_BY_CATEGORY.get(categoria);
    check(/^[0-9]{5}$/.test(id), `Código de departamento inesperado: ${id}`);
    check(provinceIds.has(provincia.id), `Provincia desconocida en ${id}`);
    check(id.startsWith(provincia.id), `El código ${id} no coincide con su provincia`);
    check(Boolean(nombre), `Falta el nombre de ${id}`);
    check(tipo !== undefined, `Categoría desconocida en ${id}: ${categoria}`);
    return [id, nombre, tipo] as const;
  });

check(
  new Set(departmentRows.map(([id]) => id)).size === departmentRows.length,
  "Hay códigos de departamento repetidos",
);
check(
  new Set(departmentRows.map(([id]) => id.slice(0, 2))).size === 24,
  "Hay provincias sin departamentos",
);

const localitiesResponse = await fetch(LOCALITIES_URL);
check(localitiesResponse.ok, `Georef respondió HTTP ${localitiesResponse.status}`);
const localities = (await localitiesResponse.json()) as {
  localidades_censales: GeorefLocalidad[];
  total: number;
};
check(localities.total > 0, "Georef no devolvió localidades");
check(
  localities.localidades_censales.length === localities.total,
  `La respuesta está incompleta: ${localities.localidades_censales.length} de ${localities.total}`,
);

const departmentIds = new Set<string>(departmentRows.map(([id]) => id));
// La fuente trae caracteres invisibles (como un guion opcional) que romperían las búsquedas.
const INVISIBLE = /[\u00ad\u200b-\u200f\u2060\ufeff]/g;
const localityRows = [...localities.localidades_censales]
  .sort((a, b) => a.id.localeCompare(b.id))
  .map(({ id, nombre: rawName, departamento }) => {
    const nombre = rawName.replace(INVISIBLE, "").replace(/\s+/g, " ").trim();
    check(!/[\p{Cc}\p{Cf}]/u.test(nombre), `Caracteres de control en ${id}`);
    check(/^[0-9]{8}$/.test(id), `Código de localidad inesperado: ${id}`);
    check(departmentIds.has(departamento.id), `Departamento desconocido en ${id}`);
    // El archivo generado no guarda el departamento: se deduce del código.
    check(id.startsWith(departamento.id), `El código ${id} no coincide con su departamento`);
    check(Boolean(nombre), `Falta el nombre de ${id}`);
    return [id, nombre] as const;
  });
check(
  new Set(localityRows.map(([id]) => id)).size === localityRows.length,
  "Hay códigos de localidad repetidos",
);

const info = {
  fuente: "Servicio Georef – argentina.gob.ar/georef",
  url: GEOREF_URL,
  urlDepartamentos: DEPARTMENTS_URL,
  urlLocalidades: LOCALITIES_URL,
  licencia: "CC BY 4.0",
  fuenteRegiones: "INDEC, metodología del IPC Nacional, Tabla 1",
  urlRegiones: REGIONS_URL,
  fechaGeneracion: new Date().toISOString().slice(0, 10),
};

await writeFile(
  OUTPUT,
  `${HEADER} se seleccionan campos, se ordenan
// por código y se agrega la región definida por el INDEC.

export const GEO_DATA_INFO = Object.freeze(${JSON.stringify(info, null, 2)} as const);

export const PROVINCIAS_DATA = [
${rows.map((row) => `  ${JSON.stringify(row)},`).join("\n")}
] as const;
`,
);
console.log(`${rows.length} provincias escritas en ${OUTPUT.pathname}`);

await writeFile(
  DEPARTMENTS_OUTPUT,
  `${HEADER} se seleccionan campos, se ordenan
// por código y se pasa la categoría a minúsculas. Cada fila es [id, nombre, tipo].

export const DEPARTAMENTOS_DATA: ReadonlyArray<
  readonly [id: string, nombre: string, tipo: "departamento" | "partido" | "comuna"]
> = [
${departmentRows.map((row) => `  ${JSON.stringify(row)},`).join("\n")}
];
`,
);
console.log(`${departmentRows.length} departamentos escritos en ${DEPARTMENTS_OUTPUT.pathname}`);

await writeFile(
  LOCALITIES_OUTPUT,
  `${HEADER} se seleccionan campos, se ordenan
// por código y se quitan caracteres invisibles de los nombres. Cada fila es [id, nombre]; los primeros 5 dígitos del id
// son el código del departamento.

export const LOCALIDADES_DATA: ReadonlyArray<readonly [id: string, nombre: string]> = [
${localityRows.map((row) => `  ${JSON.stringify(row)},`).join("\n")}
];
`,
);
console.log(`${localityRows.length} localidades escritas en ${LOCALITIES_OUTPUT.pathname}`);
