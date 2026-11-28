import { describe, expect, it } from "vitest";
import { isValidVin, normalizeVin } from "../src/vin";

const STRICT = { requireCheckDigit: true };

function expectInvalid(value: string): void {
  expect(isValidVin(value)).toBe(false);
  expect(normalizeVin(value)).toBeNull();
  expect(isValidVin(value, STRICT)).toBe(false);
}

describe("formato válido", () => {
  it.each([
    ["1M8GDM9AXKP042788", "1M8GDM9AXKP042788"],
    ["1m8gdm9axkp042788", "1M8GDM9AXKP042788"],
    ["  1M8GDM9AXKP042788  ", "1M8GDM9AXKP042788"],
    ["\r\n1M8GDM9AXKP042788\r\n", "1M8GDM9AXKP042788"],
    ["ABCDEFGHJKLMNPRST", "ABCDEFGHJKLMNPRST"],
    ["UVWXYZ01234567890", "UVWXYZ01234567890"],
  ])("%j", (input, expected) => {
    expect(isValidVin(input)).toBe(true);
    expect(normalizeVin(input)).toBe(expected);
  });
});

describe("formato inválido", () => {
  it.each([
    "",
    "   ",
    "1M8GDM9AXKP04278",
    "1M8GDM9AXKP0427880",
    "IM8GDM9AXKP042788",
    "1M8GDM9AXKPO42788",
    "1M8GDM9AXKP04278Q",
    "iM8GDM9AXKP042788",
    "1M8GDM9AXKPo42788",
    "1M8GDM9AXKP04278q",
    "1M8 GDM9AXKP042788",
    "1M8-GDM9AX-KP042788",
    "1M8.GDM9AXKP042788",
    "1M8GDM9AXKP04278-",
    "1M8GDM9AXKP04278Ñ",
    "\t1M8GDM9AXKP042788",
    // No son ASCII, pero se confunden con letras ASCII al cambiar mayúsculas.
    "1M8GDM9AXKP04278ſ",
    "1M8GDM9AXKP04278K",
    "１M8GDM9AXKP042788",
  ])("%j", expectInvalid);

  it.each([undefined, null, 12345678901234567, NaN, true, {}, [], Symbol("x")])(
    "no string (%s)",
    (input) => expectInvalid(input as string),
  );
});

describe("dígito verificador opcional", () => {
  // Resto 10 → "X"; y un caso con dígito numérico.
  it.each(["1M8GDM9AXKP042788", "1m8gdm9axkp042788", "11111111111111111"])(
    "correcto: %s",
    (vin) => {
      expect(isValidVin(vin, STRICT)).toBe(true);
      expect(normalizeVin(vin, STRICT)).toBe(vin.toUpperCase());
    },
  );

  it.each([..."0123456789ABCDEFGHJKLMNPRSTUVWYZ"])(
    "incorrecto (%s): solo falla si se exige",
    (char) => {
      const vin = `1M8GDM9A${char}KP042788`;
      expect(isValidVin(vin)).toBe(true);
      expect(isValidVin(vin, STRICT)).toBe(false);
      expect(normalizeVin(vin, STRICT)).toBeNull();
    },
  );

  it.each([undefined, {}, { requireCheckDigit: false }, null, 0, { requireCheckDigit: "true" }])(
    "no se exige con %j",
    (options) => {
      expect(isValidVin("1M8GDM9A0KP042788", options as undefined)).toBe(true);
    },
  );
});
