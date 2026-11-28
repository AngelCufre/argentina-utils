import { describe, expect, it } from "vitest";
import { isValidPatente, parsePatente } from "../src/patente";

function expectInvalid(value: string): void {
  expect(isValidPatente(value)).toBe(false);
  expect(parsePatente(value)).toBeNull();
}

describe("patentes válidas", () => {
  it.each([
    ["ABC123", "ABC123", "vieja", "auto"],
    ["abc123", "ABC123", "vieja", "auto"],
    ["ABC 123", "ABC123", "vieja", "auto"],
    ["abc-123", "ABC123", "vieja", "auto"],
    ["AB123CD", "AB123CD", "mercosur", "auto"],
    ["ab 123 cd", "AB123CD", "mercosur", "auto"],
    ["AB-123-CD", "AB123CD", "mercosur", "auto"],
    ["Ab123 cD", "AB123CD", "mercosur", "auto"],
    ["123ABC", "123ABC", "vieja", "moto"],
    ["123 abc", "123ABC", "vieja", "moto"],
    ["A123BCD", "A123BCD", "mercosur", "moto"],
    ["a-123-bcd", "A123BCD", "mercosur", "moto"],
    [" AAA000 ", "AAA000", "vieja", "auto"],
    ["\r\nZZ999ZZ\r\n", "ZZ999ZZ", "mercosur", "auto"],
  ])("%j → %s (%s, %s)", (input, plate, format, vehicle) => {
    expect(isValidPatente(input)).toBe(true);
    expect(parsePatente(input)).toEqual({ plate, format, vehicle });
  });
});

describe("patentes inválidas", () => {
  it.each([
    "",
    "   ",
    "ABC12",
    "ABC1234",
    "AB123C",
    "AB123CDE",
    "AB12CD",
    "A123BC",
    "AB1234CD",
    "ABCD123",
    "123456",
    "ABCDEF",
    "A B C 1 2 3",
    "AB-C123",
    "ABC  123",
    "ABC--123",
    "ABC.123",
    "ABC_123",
    "ABC\t123",
    "ABC\n123",
    "-ABC123",
    "ABC123-",
    "ABC123\t",
    "ÑBC123",
    "ÁBC123",
    // No son ASCII, pero al pasar a mayúsculas o ignorarlas se confunden con letras ASCII.
    "ıBC123",
    "ſBC123",
    "KBC123",
    "ＡＢＣ１２３",
  ])("%j", expectInvalid);

  it.each([undefined, null, 123, NaN, true, {}, [], ["ABC123"], Symbol("x")])(
    "no string (%s)",
    (input) => expectInvalid(input as string),
  );
});
