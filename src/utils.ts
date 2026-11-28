/** Recorta espacios y saltos de línea en los extremos. No recorta tabs. */
export function trimEdges(value: string): string | null {
  if (typeof value !== "string") return null;
  return value.replace(/^[ \r\n]+|[ \r\n]+$/g, "");
}

/** Indica si el texto tiene al menos un carácter y son todos dígitos ASCII. */
export function isOnlyDigits(value: string): boolean {
  return typeof value === "string" && /^[0-9]+$/.test(value);
}

/**
 * Quita espacios, guiones y puntos. No valida el formato ni descarta
 * otros caracteres: las letras y demás símbolos quedan en el resultado.
 */
export function stripSeparators(value: string): string | null {
  if (typeof value !== "string") return null;
  return value.replace(/[ .-]/g, "");
}

/**
 * Suma de cada dígito multiplicado por el peso de su misma posición.
 * Devuelve `null` si `digits` no son solo dígitos o si su largo no coincide
 * con la cantidad de pesos.
 */
export function weightedSum(digits: string, weights: readonly number[]): number | null {
  if (!isOnlyDigits(digits) || !Array.isArray(weights)) return null;
  if (digits.length !== weights.length) return null;
  return weights.reduce<number>((sum, weight, i) => sum + Number(digits[i]) * weight, 0);
}
