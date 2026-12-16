import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let servidor: Server;
let base = "";

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  if (typeof endereco === "object" && endereco) base = `http://127.0.0.1:${endereco.port}`;
});

after(() => servidor.close());

test("health identifica o agente e a porta", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  const dados = await r.json() as Record<string, unknown>;
  assert.equal(dados.ok, true);
  assert.equal(dados.agente, "ara833");
  assert.equal(dados.porta, 8330);
});

test("página é o muro de tijolos com balde de cola", async () => {
  const r = await fetch(`${base}/`);
  const html = await r.text();
  assert.ok(html.includes("Cartazes"));
  assert.ok(html.includes("balde de cola"));
  assert.ok(html.includes("muro"));
});

test("demo pela API traz a grade de 110 cartazes", async () => {
  const dados = await (await fetch(`${base}/api/demo`)).json() as { grade: { totalCartazes: number } };
  assert.equal(dados.grade.totalCartazes, 110);
});

test("POST /api/cartaz calcula hierarquia e devolve SVG", async () => {
  const r = await fetch(`${base}/api/cartaz`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ titulo: "Festa da Rua", data: "DOM 21 DEZ", local: "Beco do Sol", formato: "A4" }),
  });
  assert.equal(r.status, 200);
  const dados = await r.json() as { hierarquia: { nivel: string }[]; svg: string };
  assert.equal(dados.hierarquia[0].nivel, "titulo");
  assert.ok(dados.svg.includes('width="210mm"'));
});

test("POST inválido e rota desconhecida respondem erro", async () => {
  const r = await fetch(`${base}/api/cartaz`, {
    method: "POST", headers: { "content-type": "application/json" }, body: "{}",
  });
  assert.equal(r.status, 400);
  const r404 = await fetch(`${base}/api/nada`);
  assert.equal(r404.status, 404);
});
