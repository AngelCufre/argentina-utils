import { describe, expect, it } from "vitest";
import { cuitFromDni, formatCuit, isValidCuit, parseCuit, type Gender } from "../src/cuit";

function expectInvalid(value: string): void {
  expect(isValidCuit(value)).toBe(false);
  expect(parseCuit(value)).toBeNull();
  expect(formatCuit(value)).toBeNull();
}

describe("CUIT válidos", () => {
  it.each([
    ["20123456786", "persona"],
    ["23123456785", "persona"],
    ["24123456781", "persona"],
    ["27123456780", "persona"],
    ["30123456781", "empresa"],
    ["33123456780", "empresa"],
    ["34123456787", "empresa"],
    // Resto 11 → dígito verificador 0
    ["20123456700", "persona"],
  ])("%s (%s)", (digits, kind) => {
    const formatted = `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10)}`;
    expect(isValidCuit(digits)).toBe(true);
    expect(formatCuit(digits)).toBe(formatted);
    expect(parseCuit(digits)).toEqual({
      prefix: digits.slice(0, 2),
      number: digits.slice(2, 10),
      checkDigit: Number(digits.slice(10)),
      kind,
      formatted,
    });
  });

  it.each([
    "20-12345678-6",
    "20 12345678 6",
    "  20123456786  ",
    "20-12345678-6\n",
    "\r\n 20 12345678 6 \r\n",
  ])("formato aceptado %j", (input) => {
    expect(formatCuit(input)).toBe("20-12345678-6");
  });

  it("conserva los ceros a la izquierda en number", () => {
    expect(parseCuit("20-01234567-5")?.number).toBe("01234567");
  });
});

describe("dígito verificador", () => {
  it.each([0, 1, 2, 3, 4, 5, 7, 8, 9])("20-12345678-%i es inválido", (digit) => {
    expectInvalid(`20-12345678-${digit}`);
  });

  // 20-12345676 da resto 10: ningún dígito es válido.
  it.each([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])("sin dígito posible: 20-12345676-%i", (digit) => {
    expectInvalid(`20-12345676-${digit}`);
  });
});

describe("CUIT inválidos", () => {
  it.each([
    "",
    "   ",
    "2012345678",
    "201234567860",
    "2.0-1234 5678-6",
    "20-12345678 6",
    "20 12345678-6",
    "20.12345678.6",
    "20-123456786",
    "2012345678-6",
    "201-2345678-6",
    "20--12345678-6",
    "20  12345678  6",
    "-20123456786",
    "20123456786-",
    "20_12345678_6",
    "20/12345678/6",
    "20\t12345678\t6",
    "20\n12345678\n6",
    "20123456786\t",
    "2012345\n6786",
    "20-1234567a-6",
    "CUIT 20-12345678-6",
    "２０１２３４５６７８６",
  ])("formato rechazado %j", expectInvalid);

  // Dígito verificador correcto, prefijo inexistente.
  it.each(["00", "10", "21", "25", "26", "31", "99"])("prefijo %s", (prefix) => {
    const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
    const base = `${prefix}12345678`;
    const rest = 11 - (weights.reduce((s, w, i) => s + w * Number(base[i]), 0) % 11);
    expect(rest).not.toBe(10);
    expectInvalid(`${base}${rest % 11}`);
  });

  it.each([undefined, null, 20123456786, NaN, true, {}, [], ["20123456786"], Symbol("x")])(
    "no string (%s)",
    (input) => expectInvalid(input as string),
  );
});

describe("cuitFromDni", () => {
  it.each<[string, Gender, string]>([
    ["12345678", "M", "20123456786"],
    ["12345678", "F", "27123456780"],
    ["12.345.678", "M", "20123456786"],
    [" 12345678\n", "M", "20123456786"],
    ["12345670", "M", "20123456700"],
    // DNI de 7 dígitos: se completa con cero antes de calcular
    ["1234567", "M", "20012345675"],
    ["1.234.567", "M", "20012345675"],
    ["01234567", "M", "20012345675"],
    // Resto 10 con prefijo 20 / 27 → prefijo 23
    ["12345676", "M", "23123456769"],
    ["12345693", "M", "23123456939"],
    ["12345673", "F", "23123456734"],
    ["12345687", "F", "23123456874"],
  ])("%j %s → %s", (dni, gender, expected) => {
    expect(cuitFromDni(dni, gender)).toBe(expected);
    expect(isValidCuit(expected)).toBe(true);
  });

  it("genera siempre un CUIT válido", () => {
    for (let dni = 1_000_000; dni < 1_002_000; dni++) {
      for (const gender of ["M", "F"] as const) {
        const cuit = cuitFromDni(String(dni), gender);
        expect(cuit !== null && isValidCuit(cuit), `${dni} ${gender}`).toBe(true);
      }
    }
  });

  it.each(["", "123456", "123456789", "0999999", "12-345-678", "1234567a"])(
    "DNI inválido %j → null",
    (dni) => {
      expect(cuitFromDni(dni, "M")).toBeNull();
    },
  );

  it.each([undefined, null, 12345678, {}, []])("DNI no string (%s) → null", (dni) => {
    expect(cuitFromDni(dni as string, "M")).toBeNull();
  });

  it.each([undefined, null, "", "m", "f", "X", 1, {}, ["M"]])("género %j → null", (gender) => {
    expect(cuitFromDni("12345678", gender as Gender)).toBeNull();
  });
});
