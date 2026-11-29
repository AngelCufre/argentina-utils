import { resolveProvincia, getProvinciaByIndec, type Provincia } from "../provincias";
import { toSearchKey } from "../search";
import { trimEdges } from "../utils";
import { getDepartamentoById, type Departamento } from "./departamentos";

export { GEO_DATA_INFO } from "../provincias";

export interface Localidad {
  /** Código de 8 dígitos. Los primeros 5 son el del departamento. */
  id: string;
  nombre: string;
  departamentoId: string;
  provinciaIso: string;
}

export interface LocalidadFilters {
  /** Código, nombre u objeto `Provincia`. */
  provincia?: string | Readonly<Provincia>;
  /** Código de 5 dígitos u objeto `Departamento`. No acepta nombres, porque se repiten. */
  departamento?: string | Readonly<Departamento>;
}

type Row = readonly [id: string, nombre: string];

/** Los datos se cargan recién cuando se usan por primera vez. */
async function loadRows(): Promise<ReadonlyArray<Row>> {
  return (await import("../data/localidades")).LOCALIDADES_DATA;
}

function toLocalidad([id, nombre]: Row): Localidad {
  return {
    id,
    nombre,
    departamentoId: id.slice(0, 5),
    provinciaIso: getProvinciaByIndec(id.slice(0, 2))!.iso,
  };
}

/** Prefijo que deben tener los códigos según los filtros, o `null` si algún filtro no es válido. */
function toIdPrefixes(filters: LocalidadFilters): string[] | null {
  const prefixes: string[] = [];

  if (filters.provincia !== undefined) {
    const provincia = resolveProvincia(filters.provincia);
    if (provincia === null) return null;
    prefixes.push(provincia.indec);
  }

  if (filters.departamento !== undefined) {
    const value = filters.departamento;
    const departamento = getDepartamentoById(typeof value === "string" ? value : value?.id);
    if (departamento === null) return null;
    prefixes.push(departamento.id);
  }

  return prefixes;
}

/**
 * Busca por nombre completo, sin distinguir tildes ni mayúsculas. Devuelve un
 * arreglo, vacío si no hay coincidencias, o `null` si `text` no es un string o
 * algún filtro no es válido.
 */
export async function findLocalidades(
  text: string,
  filters: LocalidadFilters = {},
): Promise<Localidad[] | null> {
  const trimmed = trimEdges(text);
  if (trimmed === null || typeof filters !== "object" || filters === null) return null;

  const prefixes = toIdPrefixes(filters);
  if (prefixes === null) return null;

  const key = toSearchKey(trimmed);
  const rows = await loadRows();
  return rows
    .filter(
      ([id, nombre]) =>
        prefixes.every((prefix) => id.startsWith(prefix)) && toSearchKey(nombre) === key,
    )
    .map(toLocalidad);
}

/** Busca por código exacto. */
export async function getLocalidad(id: string): Promise<Localidad | null> {
  const trimmed = trimEdges(id);
  if (trimmed === null || !/^[0-9]{8}$/.test(trimmed)) return null;

  const row = (await loadRows()).find(([rowId]) => rowId === trimmed);
  return row === undefined ? null : toLocalidad(row);
}
