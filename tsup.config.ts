import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    geo: "src/geo/index.ts",
    "geo/localidades": "src/geo/localidades.ts",
  },
  // El código compartido va en un archivo común, para no duplicar los datos.
  splitting: true,
  format: ["esm", "cjs"],
  target: "node18",
  dts: true,
  clean: true,
});
