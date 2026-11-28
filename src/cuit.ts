import { normalizeDni } from "./dni";
import { stripSeparators, trimEdges, weightedSum } from "./utils";

export type CuitKind = "persona" | "empresa";
export type Gender = "M" | "F";

export interface ParsedCuit {
  prefix: string;
  number: string;
  checkDigit: number;
  kind: CuitKind;
  formatted: string;
}

// 11 dígitos pegados, o XX-XXXXXXXX-X con guiones o espacios (el mismo en ambos lugares).
const CUIT_PATTERN = /^(?:[0-9]{11}|[0-9]{2}([ -])[0-9]{8}\1[0-9])$/;
const WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2] as const;

const KIND_BY_PREFIX: ReadonlyMap<string, CuitKind> = new Map([
  ["20", "persona"],
  ["23", "persona"],
  ["24", "persona"],
  ["27", "persona"],
  ["30", "empresa"],
  ["33", "empresa"],
  ["34", "empresa"],
]);

/** Dígito verificador de los primeros 10 dígitos, o `null` si no existe uno válido. */
function computeCheckDigit(base: string): number | null {
  const sum = weightedSum(base, WEIGHTS);
  if (sum === null) return null;
  const result = 11 - (sum % 11);
  if (result === 10) return null;
  return result === 11 ? 0 : result;
}

/** Valida formato, prefijo y dígito verificador. No prueba que el CUIT exista. */
export function parseCuit(value: string): ParsedCuit | null {
  const trimmed = trimEdges(value);
  if (trimmed === null || !CUIT_PATTERN.test(trimmed)) return null;

  const digits = stripSeparators(trimmed)!;
  const prefix = digits.slice(0, 2);
  const number = digits.slice(2, 10);
  const checkDigit = Number(digits.slice(10));

  const kind = KIND_BY_PREFIX.get(prefix);
  if (kind === undefined || computeCheckDigit(prefix + number) !== checkDigit) return null;

  return { prefix, number, checkDigit, kind, formatted: `${prefix}-${number}-${checkDigit}` };
}

export function isValidCuit(value: string): boolean {
  return parseCuit(value) !== null;
}

/** Formatea como `XX-XXXXXXXX-X`, o devuelve `null` si no es válido. */
export function formatCuit(value: string): string | null {
  return parseCuit(value)?.formatted ?? null;
}

/**
 * Calcula el CUIT/CUIL que corresponde por algoritmo a un DNI y un género.
 * Devuelve los 11 dígitos sin guiones. El resultado puede no coincidir con el
 * asignado realmente: eso solo se confirma consultando el padrón.
 */
export function cuitFromDni(dni: string, gender: Gender): string | null {
  const normalized = normalizeDni(dni);
  if (normalized === null || (gender !== "M" && gender !== "F")) return null;

  const number = normalized.padStart(8, "0");
  const prefix = gender === "M" ? "20" : "27";
  const checkDigit = computeCheckDigit(prefix + number);
  if (checkDigit !== null) return `${prefix}${number}${checkDigit}`;

  // Sin dígito válido para 20/27: se reasigna al prefijo 23.
  return `23${number}${gender === "M" ? 9 : 4}`;
}
