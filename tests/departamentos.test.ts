import { describe, expect, it } from "vitest";
import * as core from "../src/index";
import { findDepartamento, GEO_DATA_INFO, getDepartamentos } from "../src/geo";
import { getProvinciaByIso, provincias } from "../src/provincias";

const all = provincias.flatMap((p) => getDepartamentos(p)!);
const ids = (text: string, provincia?: string) => findDepartamento(text, provincia)!.map((d) => d.id);

describe("integridad de los datos", () => {
  // Cantidades que informa Georef en la fecha de GEO_DATA_INFO. Si cambian al
  // regenerar, hay que revisar la fuente antes de actualizar esta tabla.
  it.each([
    ["C", 15], ["B", 135], ["K", 16], ["X", 26], ["W", 25], ["H", 25], ["U", 15], ["E", 17],
    ["P", 9], ["Y", 16], ["L", 22], ["F", 18], ["M", 18], ["N", 17], ["Q", 16], ["R", 13],
    ["A", 23], ["J", 19], ["D", 9], ["Z", 7], ["S", 19], ["G", 27], ["T", 17], ["V", 5],
  ])("provincia %s: %i", (letter, count) => {
    expect(getDepartamentos(letter)).toHaveLength(count);
  });

  it("hay 529 en total, sin códigos repetidos", () => {
    expect(all).toHaveLength(529);
    expect(new Set(all.map((d) => d.id)).size).toBe(529);
  });

  it("cada uno pertenece a una provincia existente y su código lo refleja", () => {
    for (const d of all) {
      expect(d.id).toMatch(/^[0-9]{5}$/);
      expect(getProvinciaByIso(d.provinciaIso)?.indec, d.id).toBe(d.id.slice(0, 2));
      expect(d.nombre.trim()).not.toBe("");
    }
  });

  it("el tipo depende de la provincia", () => {
    const expected: Record<string, string> = { "AR-B": "partido", "AR-C": "comuna" };
    for (const d of all) expect(d.tipo, d.id).toBe(expected[d.provinciaIso] ?? "departamento");
  });

  it("informa la fuente de los departamentos", () => {
    expect(GEO_DATA_INFO.urlDepartamentos).toContain("/departamentos");
  });
});

describe("getDepartamentos", () => {
  it("acepta código, nombre, alias u objeto", () => {
    const expected = getDepartamentos("AR-C");
    for (const key of ["C", "02", "CABA", getProvinciaByIso("AR-C")!]) {
      expect(getDepartamentos(key)).toEqual(expected);
    }
  });

  it("devuelve objetos congelados en un arreglo nuevo", () => {
    const first = getDepartamentos("V")!;
    expect(Object.isFrozen(first[0])).toBe(true);
    first.pop();
    expect(getDepartamentos("V")).toHaveLength(5);
  });

  it.each(["", "Narnia", "99", undefined, null, 6, {}, [], { iso: 1 }, Symbol("x")])(
    "provincia inválida (%s) → null",
    (input) => expect(getDepartamentos(input as string)).toBeNull(),
  );
});

describe("findDepartamento", () => {
  it("devuelve todos los homónimos", () => {
    expect(ids("25 de Mayo")).toEqual(["06854", "22168", "54119", "62091", "70126"]);
    expect(ids("Capital")).toHaveLength(11);
  });

  it.each(["San Martín", "san martin", "  SAN   MARTIN \n"])("tolera tildes y mayúsculas: %j", (text) => {
    expect(ids(text)).toEqual(["18147", "50098", "70091", "82126", "86175"]);
  });

  it.each(["B", "06", "AR-B", "Buenos Aires"])("filtra por provincia %j", (provincia) => {
    expect(ids("General San Martín", provincia)).toEqual(["06371"]);
  });

  it("devuelve el objeto completo", () => {
    expect(findDepartamento("la matanza")).toEqual([
      { id: "06427", nombre: "La Matanza", tipo: "partido", provinciaIso: "AR-B" },
    ]);
  });

  it.each(["", "   ", "Matanza", "Partido de La Matanza", "06427", "Narnia", "toString"])(
    "sin coincidencias %j → []",
    (text) => expect(findDepartamento(text)).toEqual([]),
  );

  it("sin coincidencias dentro de la provincia → []", () => {
    expect(findDepartamento("La Matanza", "X")).toEqual([]);
  });

  it.each([undefined, null, 25, {}, [], Symbol("x")])("texto no string (%s) → null", (text) => {
    expect(findDepartamento(text as string)).toBeNull();
  });

  it.each(["", "Narnia", null, 6, {}])("provincia inválida %j → null", (provincia) => {
    expect(findDepartamento("Capital", provincia as string)).toBeNull();
  });
});

describe("núcleo", () => {
  it("no exporta departamentos ni funciones internas", () => {
    for (const name of ["getDepartamentos", "findDepartamento", "resolveProvincia", "toSearchKey"]) {
      expect(core).not.toHaveProperty(name);
    }
  });
});
