import { GEO_DATA_INFO, PROVINCIAS_DATA } from "./data/provincias";
import { toSearchKey } from "./search";
import { trimEdges } from "./utils";

export { GEO_DATA_INFO };

/** Regiones estadísticas del INDEC. */
export type Region = "GBA" | "NOA" | "NEA" | "CUYO" | "PAMPEANA" | "PATAGONIA";

export interface Provincia {
  nombre: string;
  iso: string;
  isoLetter: string;
  indec: string;
  region: Region;
}

/** Las 24 jurisdicciones, ordenadas por código INDEC. La lista y sus elementos están congelados. */
export const provincias: readonly Readonly<Provincia>[] = Object.freeze(
  PROVINCIAS_DATA.map(({ nombre, iso, indec, region }) =>
    Object.freeze({ nombre, iso, isoLetter: iso.slice(3), indec, region }),
  ),
);

// Alias de uso común, además del nombre y el nombre completo que informa Georef.
const ALIASES: ReadonlyArray<readonly [indec: string, aliases: readonly string[]]> = [
  ["02", ["CABA", "Capital Federal", "Ciudad de Buenos Aires"]],
  ["94", ["Tierra del Fuego"]],
];

const byIndec = new Map(provincias.map((p) => [p.indec, p]));
const byIso = new Map(provincias.map((p) => [p.iso, p]));

const byName = new Map<string, Readonly<Provincia>>();
for (const { indec, nombre, nombreCompleto } of PROVINCIAS_DATA) {
  const aliases = ALIASES.find(([id]) => id === indec)?.[1] ?? [];
  for (const name of [nombre, nombreCompleto, ...aliases]) {
    byName.set(toSearchKey(name), byIndec.get(indec)!);
  }
}

/** Busca por nombre o alias, sin distinguir tildes ni mayúsculas. No acepta coincidencias parciales. */
export function findProvincia(text: string): Readonly<Provincia> | null {
  const trimmed = trimEdges(text);
  return trimmed === null ? null : (byName.get(toSearchKey(trimmed)) ?? null);
}

/** Busca por código ISO 3166-2 completo, como `AR-X`. */
export function getProvinciaByIso(code: string): Readonly<Provincia> | null {
  const trimmed = trimEdges(code);
  // Se valida antes de pasar a mayúsculas para aceptar solo letras ASCII.
  if (trimmed === null || !/^AR-[A-Z]$/i.test(trimmed)) return null;
  return byIso.get(trimmed.toUpperCase()) ?? null;
}

/** Busca por código INDEC de 2 dígitos, como `06`. */
export function getProvinciaByIndec(code: string): Readonly<Provincia> | null {
  const trimmed = trimEdges(code);
  return trimmed === null ? null : (byIndec.get(trimmed) ?? null);
}

/** Busca por código ISO (`AR-X`), letra (`X`), código INDEC (`14`), nombre o alias. */
export function getProvincia(codeOrName: string): Readonly<Provincia> | null {
  const trimmed = trimEdges(codeOrName);
  if (trimmed === null) return null;
  const iso = /^[A-Z]$/i.test(trimmed) ? `AR-${trimmed}` : trimmed;
  return getProvinciaByIso(iso) ?? getProvinciaByIndec(trimmed) ?? findProvincia(trimmed);
}

/** Acepta un código, un nombre o un objeto `Provincia`. */
export function resolveProvincia(
  provincia: string | Readonly<Provincia>,
): Readonly<Provincia> | null {
  return typeof provincia === "string"
    ? getProvincia(provincia)
    : getProvinciaByIso(provincia?.iso);
}
