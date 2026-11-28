import { getProvincia, getProvinciaByIso, provincias, type Provincia, type Region } from "./provincias";

/**
 * Región de una provincia, indicada por código, nombre u objeto `Provincia`.
 * Buenos Aires devuelve `PAMPEANA`, aunque algunos de sus partidos integran el GBA.
 */
export function getRegion(provincia: string | Readonly<Provincia>): Region | null {
  const found =
    typeof provincia === "string"
      ? getProvincia(provincia)
      : getProvinciaByIso(provincia?.iso);
  return found?.region ?? null;
}

/** Provincias de una región, ordenadas por código INDEC, o `null` si la región no existe. */
export function getProvinciasByRegion(region: Region): Readonly<Provincia>[] | null {
  const matches = provincias.filter((p) => p.region === region);
  return matches.length > 0 ? matches : null;
}
