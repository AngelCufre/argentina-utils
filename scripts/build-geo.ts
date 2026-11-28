/**
 * Genera `src/data/provincias.ts` a partir de la API Georef.
 * Uso: `npm run build:geo` (requiere Node 22.18 o superior y acceso a la red).
 * Es una herramienta de desarrollo: la librería no hace pedidos de red.
 */
import { writeFile } from "node:fs/promises";

const GEOREF_URL =
  "https://apis.datos.gob.ar/georef/api/v2.1/provincias?campos=id,nombre,nombre_completo,iso_id&max=100";
const REGIONS_URL = "https://www.indec.gob.ar/ftp/cuadros/economia/metodologia_ipc_nacional_05_17.pdf";
const OUTPUT = new URL("../src/data/provincias.ts", import.meta.url);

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

function check(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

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

const info = {
  fuente: "Servicio Georef – argentina.gob.ar/georef",
  url: GEOREF_URL,
  licencia: "CC BY 4.0",
  fuenteRegiones: "INDEC, metodología del IPC Nacional, Tabla 1",
  urlRegiones: REGIONS_URL,
  fechaGeneracion: new Date().toISOString().slice(0, 10),
};

await writeFile(
  OUTPUT,
  `// Archivo generado por scripts/build-geo.ts. No editar a mano.
// Datos de Georef (CC BY 4.0), modificados: se seleccionan campos, se ordenan
// por código y se agrega la región definida por el INDEC.

export const GEO_DATA_INFO = Object.freeze(${JSON.stringify(info, null, 2)} as const);

export const PROVINCIAS_DATA = [
${rows.map((row) => `  ${JSON.stringify(row)},`).join("\n")}
] as const;
`,
);
console.log(`${rows.length} provincias escritas en ${OUTPUT.pathname}`);
