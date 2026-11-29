// Verifica el presupuesto de tamaño del paquete. Requiere haber compilado antes.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const KB = 1000;
const BUDGET = {
  tarball: 150 * KB, // paquete comprimido
  core: 20 * KB, // todo lo que carga `argentina-utils`
};

/** Archivos que carga una entrada por imports estáticos (los `import()` no cuentan). */
function staticFiles(entry, seen = new Set()) {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  const source = readFileSync(entry, "utf8");
  const pattern = /(?:\bfrom\s*|\brequire\()["'](\.{1,2}\/[^"']+)["']/g;
  for (const [, path] of source.matchAll(pattern)) {
    staticFiles(normalize(join(dirname(entry), path)), seen);
  }
  return seen;
}

const [pack] = JSON.parse(
  execSync("npm pack --dry-run --json --ignore-scripts", { encoding: "utf8" }),
);

const results = [["paquete comprimido", pack.size, BUDGET.tarball]];
for (const entry of ["dist/index.js", "dist/index.cjs"]) {
  const bytes = [...staticFiles(entry)].reduce((sum, file) => sum + readFileSync(file).length, 0);
  results.push([`núcleo (${entry})`, bytes, BUDGET.core]);
}

for (const [name, bytes, limit] of results) {
  const ok = bytes <= limit;
  console.log(`${ok ? "ok " : "MAL"} ${name}: ${(bytes / KB).toFixed(1)} kB (máximo ${limit / KB} kB)`);
  if (!ok) process.exitCode = 1;
}
