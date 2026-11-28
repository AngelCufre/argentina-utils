import { describe, expect, it } from "vitest";
import {
  findProvincia,
  GEO_DATA_INFO,
  getProvincia,
  getProvinciaByIndec,
  getProvinciaByIso,
  provincias,
} from "../src/provincias";

const NOT_STRINGS = [undefined, null, 14, NaN, true, {}, [], ["X"], Symbol("x")];

describe("integridad de los datos", () => {
  it("hay exactamente 24 jurisdicciones", () => {
    expect(provincias).toHaveLength(24);
  });

  it.each(["nombre", "iso", "isoLetter", "indec"] as const)("no hay %s repetidos", (key) => {
    expect(new Set(provincias.map((p) => p[key])).size).toBe(24);
  });

  it("las letras ISO coinciden con las de referencia", () => {
    expect(provincias.map((p) => p.isoLetter).sort().join("")).toBe("ABCDEFGHJKLMNPQRSTUVWXYZ");
  });

  it("los códigos tienen la forma esperada y están ordenados por INDEC", () => {
    for (const p of provincias) {
      expect(p.indec).toMatch(/^[0-9]{2}$/);
      expect(p.iso).toBe(`AR-${p.isoLetter}`);
    }
    expect(provincias.map((p) => p.indec)).toEqual(provincias.map((p) => p.indec).sort());
  });

  it("la lista y sus elementos están congelados", () => {
    expect(Object.isFrozen(provincias)).toBe(true);
    expect(provincias.every((p) => Object.isFrozen(p))).toBe(true);
    expect(Object.isFrozen(GEO_DATA_INFO)).toBe(true);
  });

  it("informa la fuente y la fecha de generación", () => {
    expect(GEO_DATA_INFO.fuente).toContain("Georef");
    expect(GEO_DATA_INFO.licencia).toBe("CC BY 4.0");
    expect(GEO_DATA_INFO.fechaGeneracion).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("equivalencias entre sistemas", () => {
  it.each(provincias.map((p) => [p.nombre, p] as const))("%s", (_nombre, p) => {
    expect(getProvinciaByIso(p.iso)).toBe(p);
    expect(getProvinciaByIndec(p.indec)).toBe(p);
    for (const key of [p.iso, p.isoLetter, p.indec, p.nombre]) {
      expect(getProvincia(key)).toBe(p);
    }
  });

  it.each([
    ["C", "02"],
    ["B", "06"],
    ["x", "14"],
    ["ar-s", "82"],
    [" 94 ", "94"],
  ])("getProvincia(%j) → %s", (input, indec) => {
    expect(getProvincia(input)?.indec).toBe(indec);
  });
});

describe("findProvincia", () => {
  it.each([
    ["Córdoba", "AR-X"],
    ["cordoba", "AR-X"],
    ["CÓRDOBA", "AR-X"],
    ["Córdoba", "AR-X"],
    ["  entre   rios \n", "AR-E"],
    ["Neuquen", "AR-Q"],
    ["Provincia del Neuquén", "AR-Q"],
    ["Buenos Aires", "AR-B"],
    ["Provincia de Buenos Aires", "AR-B"],
    ["CABA", "AR-C"],
    ["C.A.B.A.", "AR-C"],
    ["Capital Federal", "AR-C"],
    ["Ciudad de Buenos Aires", "AR-C"],
    ["Ciudad Autónoma de Buenos Aires", "AR-C"],
    ["tierra del fuego", "AR-V"],
  ])("%j → %s", (input, iso) => {
    expect(findProvincia(input)?.iso).toBe(iso);
  });

  it.each(["", "   ", "Cord", "Santiago", "Buenos", "X", "14", "AR-X", "Uruguay", "toString"])(
    "%j → null",
    (input) => expect(findProvincia(input)).toBeNull(),
  );
});

describe("entradas inválidas", () => {
  it.each(["", "I", "AR-I", "AR-", "ARX", "2", "002", "00", "99", "__proto__", "ſ"])(
    "%j → null",
    (input) => {
      expect(getProvincia(input)).toBeNull();
      expect(getProvinciaByIso(input)).toBeNull();
      expect(getProvinciaByIndec(input)).toBeNull();
    },
  );

  it("cada búsqueda por código acepta solo su sistema", () => {
    expect(getProvinciaByIso("X")).toBeNull();
    expect(getProvinciaByIso("14")).toBeNull();
    expect(getProvinciaByIndec("AR-X")).toBeNull();
  });

  it.each(NOT_STRINGS)("no string (%s)", (value) => {
    const input = value as string;
    expect(findProvincia(input)).toBeNull();
    expect(getProvincia(input)).toBeNull();
    expect(getProvinciaByIso(input)).toBeNull();
    expect(getProvinciaByIndec(input)).toBeNull();
  });
});
