import { trimEdges } from "./utils";

export type PatenteFormat = "vieja" | "mercosur";
export type VehicleType = "auto" | "moto";

export interface ParsedPatente {
  plate: string;
  format: PatenteFormat;
  vehicle: VehicleType;
}

interface PatenteRule {
  pattern: RegExp;
  format: PatenteFormat;
  vehicle: VehicleType;
}

// Se admite un espacio o un guion solo entre los grupos de letras y números.
// No usar los flags `i` y `u` juntos: aceptarían letras que no son ASCII.
const RULES: readonly PatenteRule[] = [
  { pattern: /^[A-Z]{3}[ -]?[0-9]{3}$/i, format: "vieja", vehicle: "auto" },
  { pattern: /^[A-Z]{2}[ -]?[0-9]{3}[ -]?[A-Z]{2}$/i, format: "mercosur", vehicle: "auto" },
  { pattern: /^[0-9]{3}[ -]?[A-Z]{3}$/i, format: "vieja", vehicle: "moto" },
  { pattern: /^[A-Z][ -]?[0-9]{3}[ -]?[A-Z]{3}$/i, format: "mercosur", vehicle: "moto" },
];

/** Valida solo el formato. No prueba que la patente esté asignada a un vehículo. */
export function parsePatente(value: string): ParsedPatente | null {
  const trimmed = trimEdges(value);
  if (trimmed === null) return null;

  const rule = RULES.find(({ pattern }) => pattern.test(trimmed));
  if (rule === undefined) return null;

  // Se pasa a mayúsculas después de validar: `toUpperCase` convierte "ı" en "I".
  const plate = trimmed.replace(/[ -]/g, "").toUpperCase();
  return { plate, format: rule.format, vehicle: rule.vehicle };
}

export function isValidPatente(value: string): boolean {
  return parsePatente(value) !== null;
}
