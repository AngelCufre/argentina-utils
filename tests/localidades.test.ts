import { describe, expect, it } from "vitest";
import { LOCALIDADES_DATA } from "../src/data/localidades";
import { getDepartamentos } from "../src/geo";
import {
  findLocalidades,
  GEO_DATA_INFO,
  getLocalidad,
  type LocalidadFilters,
} from "../src/geo/localidades";
import * as core from "../src/index";
import { getProvinciaByIso, provincias } from "../src/provincias";

const departamentos = provincias.flatMap((p) => getDepartamentos(p)!);
const ids = async (text: string, filters?: LocalidadFilters) =>
  (await findLocalidades(text, filters))!.map((l) => l.id);

describe("integridad de los datos", () => {
  // Cantidades que informa Georef en la fecha de GEO_DATA_INFO.
  it.each([
    ["02", 15], ["06", 620], ["10", 148], ["14", 534], ["18", 97], ["22", 109], ["26", 77],
    ["30", 211], ["34", 89], ["38", 170], ["42", 90], ["46", 71], ["50", 182], ["54", 186],
    ["58", 78], ["62", 159], ["66", 163], ["70", 88], ["74", 96], ["78", 28], ["82", 412],
    ["86", 204], ["90", 181], ["94", 14],
  ])("provincia %s: %i", (indec, count) => {
    expect(LOCALIDADES_DATA.filter(([id]) => id.startsWith(indec))).toHaveLength(count);
  });

  it("hay 4022, sin códigos repetidos", () => {
    expect(LOCALIDADES_DATA).toHaveLength(4022);
    expect(new Set(LOCALIDADES_DATA.map(([id]) => id)).size).toBe(4022);
  });

  it("cada localidad pertenece a un departamento existente", () => {
    const known = new Set(departamentos.map((d) => d.id));
    const orphans = LOCALIDADES_DATA.filter(([id]) => !known.has(id.slice(0, 5)));
    expect(orphans).toEqual([]);
  });

  it("solo Antártida Argentina no tiene localidades", () => {
    const used = new Set(LOCALIDADES_DATA.map(([id]) => id.slice(0, 5)));
    expect(departamentos.filter((d) => !used.has(d.id)).map((d) => d.id)).toEqual(["94028"]);
  });

  it("los códigos y nombres están limpios", () => {
    const bad = LOCALIDADES_DATA.filter(
      ([id, nombre]) =>
        !/^[0-9]{8}$/.test(id) || nombre === "" || nombre !== nombre.trim() || /[\p{Cc}\p{Cf}]|\s{2}/u.test(nombre),
    );
    expect(bad).toEqual([]);
  });

  it("informa la fuente de las localidades", () => {
    expect(GEO_DATA_INFO.urlLocalidades).toContain("/localidades-censales");
  });
});

describe("findLocalidades", () => {
  it("devuelve el objeto completo", async () => {
    expect(await findLocalidades("tolhuin")).toEqual([
      { id: "94011010", nombre: "Tolhuin", departamentoId: "94011", provinciaIso: "AR-V" },
    ]);
  });

  it.each(["Río del Valle", "rio del valle", "  RIO   DEL VALLE\n"])("tolera tildes: %j", async (text) => {
    expect(await ids(text)).toEqual(["66007150"]);
  });

  it("devuelve todos los homónimos", async () => {
    expect(await ids("San Pedro")).toHaveLength(13);
  });

  it.each(["B", "06", "AR-B", "Buenos Aires", getProvinciaByIso("AR-B")!])(
    "filtra por provincia %j",
    async (provincia) => {
      expect(await ids("San Pedro", { provincia })).toEqual(["06770050"]);
    },
  );

  it("filtra por departamento, como código u objeto", async () => {
    const departamento = getDepartamentos("G")!.find((d) => d.id === "86049")!;
    for (const value of ["86049", departamento]) {
      expect(await ids("San Pedro", { departamento: value })).toEqual(["86049090"]);
    }
  });

  it("combina los filtros", async () => {
    expect(await ids("San Pedro", { provincia: "G", departamento: "86049" })).toEqual(["86049090"]);
    expect(await ids("San Pedro", { provincia: "B", departamento: "86049" })).toEqual([]);
    expect(await ids("San Pedro", { provincia: undefined, departamento: undefined })).toHaveLength(13);
  });

  it.each(["", "   ", "Tolhu", "94011010", "Narnia", "Palermo", "toString"])(
    "sin coincidencias %j → []",
    async (text) => expect(await findLocalidades(text)).toEqual([]),
  );

  it.each([undefined, null, 1, {}, [], Symbol("x")])("texto no string (%s) → null", async (text) => {
    await expect(findLocalidades(text as string)).resolves.toBeNull();
  });

  it.each([
    null,
    "B",
    1,
    { provincia: "Narnia" },
    { provincia: null },
    { departamento: "Capital" },
    { departamento: "99999" },
    { departamento: null },
    { departamento: {} },
    { departamento: 86049 },
  ])("filtros inválidos %j → null", async (filters) => {
    await expect(findLocalidades("San Pedro", filters as LocalidadFilters)).resolves.toBeNull();
  });
});

describe("getLocalidad", () => {
  it.each(["94011010", " 94011010\n"])("%j", async (id) => {
    expect((await getLocalidad(id))?.nombre).toBe("Tolhuin");
  });

  it.each(["", "9401101", "940110100", "99999999", "Tolhuin", "94-011-010", undefined, null, 94011010, {}])(
    "%j → null",
    async (id) => {
      await expect(getLocalidad(id as string)).resolves.toBeNull();
    },
  );
});

describe("otras entradas", () => {
  it("el núcleo no exporta funciones de localidades", () => {
    expect(core).not.toHaveProperty("findLocalidades");
    expect(core).not.toHaveProperty("getLocalidad");
  });
});
