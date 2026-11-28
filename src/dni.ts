import { stripSeparators, trimEdges } from "./utils";

// Dígitos pegados (7 u 8) o con puntos de miles: X.XXX.XXX / XX.XXX.XXX
const DNI_PATTERN = /^(?:[0-9]{7,8}|[0-9]{1,2}\.[0-9]{3}\.[0-9]{3})$/;
const MIN_DNI = 1_000_000;

/**
 * Devuelve el DNI como dígitos sin puntos ni ceros a la izquierda,
 * o `null` si el formato no es válido.
 */
export function normalizeDni(value: string): string | null {
  const trimmed = trimEdges(value);
  if (trimmed === null || !DNI_PATTERN.test(trimmed)) return null;
  const number = Number(stripSeparators(trimmed));
  return number >= MIN_DNI ? String(number) : null;
}

/** Valida solo el formato: el DNI no tiene dígito verificador. */
export function isValidDni(value: string): boolean {
  return normalizeDni(value) !== null;
}

/** Formatea como `12.345.678`, o devuelve `null` si no es válido. */
export function formatDni(value: string): string | null {
  const digits = normalizeDni(value);
  return digits === null ? null : digits.replace(/\B(?=(?:[0-9]{3})+$)/g, ".");
}
