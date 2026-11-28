import { describe, expect, it } from "vitest";
import { provincias, type Region } from "../src/provincias";
import { getProvinciasByRegion, getRegion } from "../src/regiones";

// Composición según la Tabla 1 de la metodología del IPC Nacional del INDEC.
const EXPECTED: [Region, string][] = [
  ["GBA", "C"],
  ["CUYO", "DJM"],
  ["NEA", "HNPW"],
  ["NOA", "AFGKTY"],
  ["PAMPEANA", "BELSX"],
  ["PATAGONIA", "QRUVZ"],
];

describe("regiones", () => {
  it.each(EXPECTED)("%s", (region, letters) => {
    const found = getProvinciasByRegion(region)!;
    expect(found.map((p) => p.isoLetter).sort().join("")).toBe(letters);
    for (const p of found) expect(getRegion(p)).toBe(region);
  });

  it("cada provincia pertenece a una sola región", () => {
    const all = EXPECTED.flatMap(([region]) => getProvinciasByRegion(region)!);
    expect(all).toHaveLength(24);
    expect(new Set(all).size).toBe(24);
    expect(provincias.every((p) => getRegion(p) !== null)).toBe(true);
  });

  it.each(["B", "AR-B", "06", "Buenos Aires"])("Buenos Aires (%j) es PAMPEANA", (input) => {
    expect(getRegion(input)).toBe("PAMPEANA");
  });

  it("devuelve una copia que se puede modificar sin afectar los datos", () => {
    getProvinciasByRegion("CUYO")!.pop();
    expect(getProvinciasByRegion("CUYO")).toHaveLength(3);
  });

  it.each(["", "Narnia", undefined, null, 6, {}, [], { iso: 1 }])(
    "getRegion(%j) → null",
    (input) => expect(getRegion(input as string)).toBeNull(),
  );

  it.each(["", "cuyo", "Patagonia", "NORTE", undefined, null, 1, {}])(
    "getProvinciasByRegion(%j) → null",
    (input) => expect(getProvinciasByRegion(input as Region)).toBeNull(),
  );
});
