import { describe, expect, it } from "vitest";
import { isValidCbu, parseCbu } from "../src/cbu";

const VALID = "0170099220000067797370";

function expectInvalid(value: string): void {
  expect(isValidCbu(value)).toBe(false);
  expect(parseCbu(value)).toBeNull();
}

describe("CBU válidos", () => {
  it.each([
    VALID,
    "01700992 20000067797370",
    "01700992-20000067797370",
    `  ${VALID}  `,
    `\r\n${VALID}\r\n`,
  ])("%j", (input) => {
    expect(isValidCbu(input)).toBe(true);
    expect(parseCbu(input)).toEqual({
      bankCode: "017",
      branchCode: "0099",
      accountNumber: "2000006779737",
    });
  });

  // Las dos sumas son múltiplo de 10 → ambos verificadores son 0.
  // Solo se revisan los verificadores, así que 22 ceros también pasan.
  it("acepta verificadores 0 cuando la suma es múltiplo de 10", () => {
    expect(isValidCbu("0".repeat(22))).toBe(true);
  });
});

describe("dígitos verificadores", () => {
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  it.each(digits.filter((d) => d !== 2))("bloque 1 con verificador %i", (d) => {
    expectInvalid(`${VALID.slice(0, 7)}${d}${VALID.slice(8)}`);
  });

  it.each(digits.filter((d) => d !== 0))("bloque 2 con verificador %i", (d) => {
    expectInvalid(`${VALID.slice(0, 21)}${d}`);
  });

  // Los pesos 1, 3, 7 y 9 son coprimos con 10: todo cambio de un dígito se detecta.
  it("detecta el cambio de cualquier dígito", () => {
    for (let i = 0; i < VALID.length; i++) {
      for (const d of digits) {
        if (d === Number(VALID[i])) continue;
        const changed = `${VALID.slice(0, i)}${d}${VALID.slice(i + 1)}`;
        expect(isValidCbu(changed), changed).toBe(false);
      }
    }
  });
});

describe("CBU inválidos", () => {
  it.each([
    "",
    "   ",
    VALID.slice(1),
    VALID.slice(0, 21),
    `${VALID}0`,
    "0170099-220000067797370",
    "017009922-0000067797370",
    "017-0099-2-2000006779737-0",
    "01700992.20000067797370",
    "01700992  20000067797370",
    "01700992 -20000067797370",
    "01700992\t20000067797370",
    "01700992\n20000067797370",
    `-${VALID}`,
    `${VALID}-`,
    `\t${VALID}`,
    `CBU ${VALID}`,
    "017009922000006779737O",
    "０１７００９９２２０００００６７７９７３７０",
  ])("formato rechazado %j", expectInvalid);

  it.each([undefined, null, 170099220000067797370, NaN, true, {}, [], [VALID], Symbol("x")])(
    "no string (%s)",
    (input) => expectInvalid(input as string),
  );
});
