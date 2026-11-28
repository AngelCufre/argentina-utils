import { trimEdges } from "./utils";

export interface VinOptions {
  /**
   * Exige además el dígito verificador de la posición 9. Es obligatorio en
   * Norteamérica, pero no es un estándar mundial. Por defecto no se revisa.
   */
  requireCheckDigit?: boolean;
}

// 17 letras o números, sin I, O ni Q.
// No usar los flags `i` y `u` juntos: aceptarían letras que no son ASCII.
const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/i;

// El peso 0 corresponde a la posición del propio dígito verificador.
const WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2] as const;

const LETTER_VALUES: Readonly<Record<string, number>> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
  J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
  S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
};

/** Indica si la posición 9 coincide con el dígito calculado. Espera un VIN en mayúsculas. */
function hasValidCheckDigit(vin: string): boolean {
  const sum = WEIGHTS.reduce<number>((total, weight, i) => {
    const char = vin.charAt(i);
    return total + (LETTER_VALUES[char] ?? Number(char)) * weight;
  }, 0);
  const remainder = sum % 11;
  return vin.charAt(8) === (remainder === 10 ? "X" : String(remainder));
}

/**
 * Devuelve el número de chasis (VIN) en mayúsculas, o `null` si no es válido.
 * No prueba que el vehículo exista.
 */
export function normalizeVin(value: string, options?: VinOptions): string | null {
  const trimmed = trimEdges(value);
  if (trimmed === null || !VIN_PATTERN.test(trimmed)) return null;

  const vin = trimmed.toUpperCase();
  if (options?.requireCheckDigit === true && !hasValidCheckDigit(vin)) return null;
  return vin;
}

export function isValidVin(value: string, options?: VinOptions): boolean {
  return normalizeVin(value, options) !== null;
}
