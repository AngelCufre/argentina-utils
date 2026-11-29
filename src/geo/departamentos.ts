import { DEPARTAMENTOS_DATA } from "../data/departamentos";
import { getProvinciaByIndec, resolveProvincia, type Provincia } from "../provincias";
import { toSearchKey } from "../search";
import { trimEdges } from "../utils";

export type DepartamentoTipo = "departamento" | "partido" | "comuna";

export interface Departamento {
  /** Código INDEC de 5 dígitos: provincia (2) y departamento (3). */
  id: string;
  nombre: string;
  tipo: DepartamentoTipo;
  provinciaIso: string;
}

const departamentos: readonly Readonly<Departamento>[] = DEPARTAMENTOS_DATA.map(
  ([id, nombre, tipo]) =>
    Object.freeze({
      id,
      nombre,
      tipo,
      provinciaIso: getProvinciaByIndec(id.slice(0, 2))!.iso,
    }),
);

const byId = new Map(departamentos.map((d) => [d.id, d]));

/** Uso interno: no se exporta desde `argentina-utils/geo`. */
export function getDepartamentoById(id: string): Readonly<Departamento> | null {
  return byId.get(id) ?? null;
}

/**
 * Departamentos, partidos o comunas de una provincia, ordenados por código.
 * Devuelve `null` si la provincia no existe.
 */
export function getDepartamentos(
  provincia: string | Readonly<Provincia>,
): Readonly<Departamento>[] | null {
  const found = resolveProvincia(provincia);
  return found === null ? null : departamentos.filter((d) => d.provinciaIso === found.iso);
}

/**
 * Busca por nombre completo, sin distinguir tildes ni mayúsculas. Como hay nombres
 * repetidos, devuelve un arreglo, vacío si no hay coincidencias. Devuelve `null`
 * si `text` no es un string o si se indica una provincia que no existe.
 */
export function findDepartamento(
  text: string,
  provincia?: string | Readonly<Provincia>,
): Readonly<Departamento>[] | null {
  const trimmed = trimEdges(text);
  if (trimmed === null) return null;

  const candidates = provincia === undefined ? departamentos : getDepartamentos(provincia);
  if (candidates === null) return null;

  const key = toSearchKey(trimmed);
  return candidates.filter((d) => toSearchKey(d.nombre) === key);
}
