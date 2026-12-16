import { test } from "node:test";
import assert from "node:assert/strict";
import { dadosDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo é determinística e traz os números conferidos", () => {
  assert.equal(relatorioDemo(), relatorioDemo());
  const texto = relatorioDemo();
  assert.ok(texto.includes("150pt"));
  assert.ok(texto.includes("110 cartazes"));
  assert.ok(texto.includes("14.31:1"));
});

test("dadosDemo expõe hierarquia, checagens, versões e grade", () => {
  const d = dadosDemo();
  assert.equal(d.hierarquia.length, 4);
  assert.equal(d.versoes.length, 2);
  assert.equal(d.grade.totalCartazes, 110);
  assert.ok(d.checagens.every((c) => c.nivel === "ok"));
});

test("gráfico é determinístico e marca o alvo", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes("alvo: 8 m"));
  assert.ok(svg.includes("9,3 m"));
});
