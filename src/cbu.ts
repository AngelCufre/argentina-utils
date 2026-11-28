import { stripSeparators, trimEdges, weightedSum } from "./utils";

export interface ParsedCbu {
  bankCode: string;
  branchCode: string;
  accountNumber: string;
}

// 22 dígitos pegados, o los bloques de 8 y 14 separados por un guion o un espacio.
const CBU_PATTERN = /^[0-9]{8}[ -]?[0-9]{14}$/;
const BANK_BRANCH_WEIGHTS = [7, 1, 3, 9, 7, 1, 3] as const;
const ACCOUNT_WEIGHTS = [3, 9, 7, 1, 3, 9, 7, 1, 3, 9, 7, 1, 3] as const;

/** Indica si el último dígito del bloque es el verificador de los anteriores. */
function hasValidCheckDigit(block: string, weights: readonly number[]): boolean {
  const sum = weightedSum(block.slice(0, -1), weights);
  return sum !== null && (10 - (sum % 10)) % 10 === Number(block.slice(-1));
}

/**
 * Valida el formato y los dos dígitos verificadores de un CBU o CVU.
 * No prueba que la cuenta exista.
 */
export function parseCbu(value: string): ParsedCbu | null {
  const trimmed = trimEdges(value);
  if (trimmed === null || !CBU_PATTERN.test(trimmed)) return null;

  const digits = stripSeparators(trimmed)!;
  if (
    !hasValidCheckDigit(digits.slice(0, 8), BANK_BRANCH_WEIGHTS) ||
    !hasValidCheckDigit(digits.slice(8), ACCOUNT_WEIGHTS)
  ) {
    return null;
  }

  return {
    bankCode: digits.slice(0, 3),
    branchCode: digits.slice(3, 7),
    accountNumber: digits.slice(8, 21),
  };
}

export function isValidCbu(value: string): boolean {
  return parseCbu(value) !== null;
}
