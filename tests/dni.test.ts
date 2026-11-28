import { describe, expect, it } from "vitest";
import { formatDni, isValidDni, normalizeDni } from "../src/dni";

describe("DNI válidos", () => {
  it.each([
    ["12345678", "12345678", "12.345.678"],
    ["12.345.678", "12345678", "12.345.678"],
    ["1234567", "1234567", "1.234.567"],
    ["1.234.567", "1234567", "1.234.567"],
    ["01234567", "1234567", "1.234.567"],
    ["01.234.567", "1234567", "1.234.567"],
    ["1000000", "1000000", "1.000.000"],
    ["99999999", "99999999", "99.999.999"],
    ["  12345678  ", "12345678", "12.345.678"],
    ["12.345.678\n", "12345678", "12.345.678"],
    ["\r\n12345678\r\n", "12345678", "12.345.678"],
  ])("%j", (input, normalized, formatted) => {
    expect(isValidDni(input)).toBe(true);
    expect(normalizeDni(input)).toBe(normalized);
    expect(formatDni(input)).toBe(formatted);
  });
});

describe("DNI inválidos", () => {
  it.each([
    "",
    "   ",
    "123456",
    "123456789",
    "999999",
    "0999999",
    "00999999",
    "0.999.999",
    "00000000",
    "12 345 678",
    "12-345-678",
    "12.345678",
    "12345.678",
    "1.2.345.678",
    "123.456.78",
    ".12345678",
    "12.345.678.",
    "012.345.678",
    "12\t345678",
    "\t12345678",
    "12345678\t",
    "1234\n5678",
    "1234567a",
    "a12345678",
    "-12345678",
    "+12345678",
    "1234567e1",
    "１２３４５６７８",
  ])("%j", (input) => {
    expect(isValidDni(input)).toBe(false);
    expect(normalizeDni(input)).toBeNull();
    expect(formatDni(input)).toBeNull();
  });

  it.each([undefined, null, 12345678, NaN, true, {}, [], ["12345678"], Symbol("x")])(
    "no string (%s)",
    (input) => {
      const value = input as string;
      expect(isValidDni(value)).toBe(false);
      expect(normalizeDni(value)).toBeNull();
      expect(formatDni(value)).toBeNull();
    },
  );
});
