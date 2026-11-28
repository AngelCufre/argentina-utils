import { trimEdges } from "./utils";

export type PhoneType = "movil" | "fijo" | "desconocido";

export interface ParsedPhone {
  national: string;
  e164: string;
  type: PhoneType;
}

// Un "+" inicial opcional y grupos de dígitos, algunos entre paréntesis,
// separados como máximo por un espacio, un guion o un punto.
const PHONE_PATTERN = /^\+?(?:[0-9]|\([0-9]+\))(?:[ .-]?(?:[0-9]|\([0-9]+\)))*$/;
// Código de área (1, 2 o 3 inicial) más número de abonado.
const NATIONAL_PATTERN = /^[123][0-9]{9}$/;
// Largos posibles del código de área: ahí puede estar el 15.
const AREA_CODE_LENGTHS = [2, 3, 4] as const;

/** Quita el 15 que sigue al código de área en un número de 12 dígitos, o devuelve `null`. */
function removeMobilePrefix(digits: string): string | null {
  if (digits.length !== 12) return null;
  const position = AREA_CODE_LENGTHS.find((i) => digits.startsWith("15", i));
  return position === undefined ? null : digits.slice(0, position) + digits.slice(position + 2);
}

/**
 * Interpreta un número argentino. Solo revisa su forma: no valida que el código
 * de área exista ni que la línea esté en uso.
 */
export function parsePhone(value: string): ParsedPhone | null {
  const trimmed = trimEdges(value);
  if (trimmed === null || !PHONE_PATTERN.test(trimmed)) return null;
  if (trimmed.indexOf("(") !== trimmed.lastIndexOf("(")) return null; // un solo par de paréntesis

  let digits = trimmed.replace(/[^0-9]/g, "");
  let isMobile = false;

  const countryCode = trimmed.startsWith("+") ? "54" : digits.startsWith("0054") ? "0054" : null;
  if (countryCode !== null) {
    if (!digits.startsWith(countryCode)) return null;
    digits = digits.slice(countryCode.length);
    // El 9 de móvil solo existe en el formato internacional.
    if (digits.startsWith("9")) {
      isMobile = true;
      digits = digits.slice(1);
    }
  }

  if (digits.startsWith("0")) digits = digits.slice(1);

  const withoutPrefix = removeMobilePrefix(digits);
  if (withoutPrefix !== null) {
    isMobile = true;
    digits = withoutPrefix;
  }

  if (!NATIONAL_PATTERN.test(digits)) return null;

  // Sin 9 ni 15 no se puede saber si es móvil o fijo.
  return {
    national: digits,
    e164: `+54${isMobile ? "9" : ""}${digits}`,
    type: isMobile ? "movil" : "desconocido",
  };
}

export function isValidPhone(value: string): boolean {
  return parsePhone(value) !== null;
}

/**
 * Formato internacional legible: `+54 9 1112345678` o `+54 1112345678`.
 * No separa el código de área porque su largo varía y no hay una tabla para saberlo.
 */
export function formatPhone(value: string): string | null {
  const phone = parsePhone(value);
  if (phone === null) return null;
  return `+54 ${phone.type === "movil" ? "9 " : ""}${phone.national}`;
}
