import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(raiz, "bin", "ara833");

function rodar(...args: string[]): string {
  return execFileSync(bin, args, { encoding: "utf-8" });
}

test("--version e help", () => {
  assert.ok(rodar("--version").includes("ara833"));
  assert.ok(rodar("help").includes("grade"));
});

test("demo e grade pela CLI", () => {
  assert.ok(rodar("demo").includes("Noite do Lambe"));
  assert.ok(rodar("grade", "6", "2.2").includes("110 cartazes"));
});

test("legibilidade do exemplo passa", () => {
  const saida = rodar("legibilidade", join(raiz, "exemplo", "cartaz-show.json"));
  assert.ok(saida.includes("[ok]"));
  assert.ok(!saida.includes("[erro]"));
});

test("cartaz da demo sai em SVG", () => {
  assert.ok(rodar("cartaz").includes("<svg"));
});
