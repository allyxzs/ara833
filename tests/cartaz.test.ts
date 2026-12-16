import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cartazDeJson, checarCartaz, contraste, distanciaLeituraM, gerarSvgCartaz,
  gradeColagem, hierarquia, quebrarLinhas, tamanhoQueCabe, versoes,
} from "../src/cartaz.ts";
import { CARTAZ_DEMO } from "../src/demo.ts";

test("quebrarLinhas respeita o limite e não parte palavra", () => {
  assert.deepEqual(quebrarLinhas("NOITE DO LAMBE", 6), ["NOITE", "DO", "LAMBE"]);
  assert.deepEqual(quebrarLinhas("  ", 10), []);
  assert.deepEqual(quebrarLinhas("FEIRA DE RUA", 12), ["FEIRA DE RUA"]);
});

test("tamanhoQueCabe desce o corpo até caber nas linhas", () => {
  const curto = tamanhoQueCabe("LAMBE", 297, 3, 150, 40);
  assert.equal(curto.tamanhoPt, 150);
  const longo = tamanhoQueCabe("GRANDE FESTA DA COLHEITA DO MILHO VERDE", 210, 2, 150, 20);
  assert.ok(longo.tamanhoPt < 150);
  assert.ok(longo.linhas.length <= 2);
});

test("distanciaLeituraM cresce com o corpo", () => {
  assert.equal(distanciaLeituraM(150), 9.3);
  assert.ok(distanciaLeituraM(200) > distanciaLeituraM(100));
  assert.equal(distanciaLeituraM(0), 0);
});

test("hierarquia da demo: título manda, chamada obedece", () => {
  const niveis = hierarquia(CARTAZ_DEMO);
  assert.deepEqual(niveis.map((n) => n.nivel), ["titulo", "subtitulo", "informacao", "chamada"]);
  assert.equal(niveis[0].tamanhoPt, 150);
  assert.equal(niveis[0].distanciaLeituraM, 9.3);
  for (let i = 1; i < niveis.length; i++) {
    assert.ok(niveis[i].tamanhoPt < niveis[i - 1].tamanhoPt);
  }
});

test("versões A3 e A4: A4 é o A3 dividido por raiz de 2", () => {
  const [a3, a4] = versoes(CARTAZ_DEMO);
  assert.equal(a3.niveis[0].tamanhoPt, 150);
  assert.equal(a4.niveis[0].tamanhoPt, 106);
  assert.ok(a4.niveis[0].distanciaLeituraM < a3.niveis[0].distanciaLeituraM);
});

test("contraste WCAG: preto no branco é 21, cor nela mesma é 1", () => {
  assert.equal(contraste("#000000", "#ffffff"), 21);
  assert.equal(contraste("#c93b2a", "#c93b2a"), 1);
  assert.equal(contraste("#1d1a16", "#f4e9c8"), 14.31);
});

test("checagens da demo passam todas", () => {
  const checagens = checarCartaz(CARTAZ_DEMO);
  assert.ok(checagens.every((c) => c.nivel === "ok"));
  assert.equal(checagens.length, 5);
});

test("checagens pegam alvo longe, sem data/local e contraste ruim", () => {
  const ruim = { ...CARTAZ_DEMO, distanciaAlvoM: 30, data: "", local: "", corTexto: "#e8dcc0" };
  const niveis = checarCartaz(ruim).map((c) => c.nivel);
  assert.ok(niveis.filter((n) => n === "erro").length >= 4);
});

test("grade de colagem do muro da demo", () => {
  const g = gradeColagem(6, 2.2, "A3");
  assert.deepEqual(
    [g.colunas, g.fileiras, g.totalCartazes, g.areaPapelM2, g.colaLitros, g.tempoColagemMin],
    [22, 5, 110, 13.72, 1.2, 275],
  );
  const a4 = gradeColagem(6, 2.2, "A4");
  assert.equal(a4.totalCartazes, 264);
  assert.throws(() => gradeColagem(0, 2, "A3"));
  assert.throws(() => gradeColagem(6, 2.2, "A3", 99));
});

test("cartazDeJson valida e aplica padrões", () => {
  const c = cartazDeJson({ titulo: "Show" });
  assert.equal(c.formato, "A3");
  assert.equal(c.distanciaAlvoM, 8);
  assert.throws(() => cartazDeJson({}));
  assert.throws(() => cartazDeJson({ titulo: "X", formato: "A2" }));
  assert.throws(() => cartazDeJson({ titulo: "X", corFundo: "vermelho" }));
  assert.throws(() => cartazDeJson("não é objeto"));
});

test("SVG do cartaz tem o tamanho do formato e escapa o texto", () => {
  const svg = gerarSvgCartaz({ ...CARTAZ_DEMO, titulo: "Rock & <Rua>" });
  assert.ok(svg.includes('width="297mm" height="420mm"'));
  assert.ok(svg.includes("ROCK &amp;"));
  assert.ok(!svg.includes("<RUA>"));
  const a4 = gerarSvgCartaz({ ...CARTAZ_DEMO, formato: "A4" });
  assert.ok(a4.includes('width="210mm" height="297mm"'));
  assert.equal(gerarSvgCartaz(CARTAZ_DEMO), gerarSvgCartaz(CARTAZ_DEMO));
});
