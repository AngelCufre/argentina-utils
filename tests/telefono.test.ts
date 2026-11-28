import { describe, expect, it } from "vitest";
import { formatPhone, isValidPhone, parsePhone, type PhoneType } from "../src/telefono";

function expectInvalid(value: string): void {
  expect(isValidPhone(value)).toBe(false);
  expect(parsePhone(value)).toBeNull();
  expect(formatPhone(value)).toBeNull();
}

describe("teléfonos válidos", () => {
  it.each<[string, string, PhoneType]>([
    ["+54 9 11 1234-5678", "1112345678", "movil"],
    ["+5491112345678", "1112345678", "movil"],
    ["0054 9 11 1234-5678", "1112345678", "movil"],
    ["+54 9 351 123-4567", "3511234567", "movil"],
    ["+54 9 2965 12-3456", "2965123456", "movil"],
    ["011 15 1234-5678", "1112345678", "movil"],
    ["11 15 1234 5678", "1112345678", "movil"],
    ["(011) 15-1234-5678", "1112345678", "movil"],
    ["0351 15 123-4567", "3511234567", "movil"],
    ["02965 15 12-3456", "2965123456", "movil"],
    ["+54 11 15 1234-5678", "1112345678", "movil"],
    ["+54 9 011 15 1234-5678", "1112345678", "movil"],
    ["(011) 4123-4567", "1141234567", "desconocido"],
    ["01141234567", "1141234567", "desconocido"],
    ["1112345678", "1112345678", "desconocido"],
    ["11.1234.5678", "1112345678", "desconocido"],
    ["+54 11 4123-4567", "1141234567", "desconocido"],
    ["+54 (11) 4123-4567", "1141234567", "desconocido"],
    ["00541141234567", "1141234567", "desconocido"],
    ["  3511234567\r\n", "3511234567", "desconocido"],
  ])("%j → %s (%s)", (input, national, type) => {
    const mobile = type === "movil";
    expect(isValidPhone(input)).toBe(true);
    expect(parsePhone(input)).toEqual({
      national,
      e164: `+54${mobile ? "9" : ""}${national}`,
      type,
    });
    expect(formatPhone(input)).toBe(`+54 ${mobile ? "9 " : ""}${national}`);
  });

  it("la salida de formatPhone y e164 se vuelve a interpretar igual", () => {
    for (const input of ["011 15 1234-5678", "(011) 4123-4567"]) {
      const parsed = parsePhone(input)!;
      expect(parsePhone(parsed.e164)).toEqual(parsed);
      expect(parsePhone(formatPhone(input)!)).toEqual(parsed);
    }
  });
});

describe("casos ambiguos (limitaciones conocidas)", () => {
  it("un móvil local sin código de área se toma como número nacional", () => {
    expect(parsePhone("15 1234-5678")).toEqual({
      national: "1512345678",
      e164: "+541512345678",
      type: "desconocido",
    });
  });

  it("12 dígitos mal escritos que tienen un 15 en esas posiciones pasan como móvil", () => {
    // Podría ser "11 4152-3456" con dos dígitos de más.
    expect(parsePhone("114115234567")).toMatchObject({ national: "1141234567", type: "movil" });
  });

  it("con 15 en las posiciones 2 y 4, quitar cualquiera da el mismo número", () => {
    expect(parsePhone("291515123456")?.national).toBe("2915123456");
  });

  it("no comprueba que el código de área exista", () => {
    expect(isValidPhone("3999999999")).toBe(true);
  });
});

describe("teléfonos inválidos", () => {
  it.each([
    "",
    "   ",
    "4123-4567",
    "111234567",
    "11123456789",
    "111234567890", // 12 dígitos sin 15 en una posición posible
    "123456789015",
    "4112345678",
    "0800 123 4567",
    "0810-123-4567",
    "00 11 1234-5678",
    "9 11 1234-5678", // el 9 solo se acepta en formato internacional
    "54 9 11 1234-5678", // falta el "+" o el "00"
    "+55 11 1234-5678",
    "+1 11 1234-5678",
    "0055 11 1234-5678",
    "+",
    "++54 11 1234-5678",
    "54+ 11 1234-5678",
    "(+54) 11 1234-5678",
    "(011 4123-4567",
    "011) 4123-4567",
    "() 1112345678",
    "((011)) 4123-4567",
    "(011) (4123) 4567",
    "11  1234-5678",
    "11--12345678",
    "11 - 1234 5678",
    "-1112345678",
    "1112345678-",
    "11/1234/5678",
    "11\t12345678",
    "1112345678a",
    "tel: 1112345678",
    "１１１２３４５６７８",
    `${"1 ".repeat(5000)}x`,
  ])("%j", expectInvalid);

  it.each([undefined, null, 1112345678, NaN, true, {}, [], ["1112345678"], Symbol("x")])(
    "no string (%s)",
    (input) => expectInvalid(input as string),
  );
});
