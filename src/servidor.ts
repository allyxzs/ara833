// servidor.ts — HTTP local do ARA 833, só em 127.0.0.1:8330.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { cartazDeJson, checarCartaz, gerarSvgCartaz, gradeColagem, hierarquia, versoes } from "./cartaz.ts";
import { dadosDemo, CARTAZ_DEMO } from "./demo.ts";
import { PAGINA_HTML } from "./pagina.ts";

export const PORTA_PADRAO = 8330;
const LIMITE_CORPO = 256 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new Error("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  return JSON.parse(Buffer.concat(pedacos).toString("utf-8"));
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    void tratar(req, res).catch((erro: Error) => {
      responderJson(res, 400, { ok: false, erro: erro.message });
    });
  });
}

async function tratar(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  const caminho = url.pathname;

  if (caminho === "/" && req.method === "GET") {
    res.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "no-referrer",
      "content-security-policy":
        "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'",
    });
    res.end(PAGINA_HTML);
    return;
  }
  if (caminho === "/api/health" && req.method === "GET") {
    responderJson(res, 200, { ok: true, agente: "ara833", nome: "Cartazes & Lambe-lambes", porta: PORTA_PADRAO });
    return;
  }
  if (caminho === "/api/demo" && req.method === "GET") {
    responderJson(res, 200, dadosDemo());
    return;
  }
  if (caminho === "/api/cartaz.svg" && req.method === "GET") {
    res.writeHead(200, { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "no-store" });
    res.end(gerarSvgCartaz(CARTAZ_DEMO));
    return;
  }
  if (caminho === "/api/cartaz" && req.method === "POST") {
    const cartaz = cartazDeJson(await lerJson(req));
    responderJson(res, 200, {
      cartaz,
      hierarquia: hierarquia(cartaz),
      checagens: checarCartaz(cartaz),
      versoes: versoes(cartaz).map((v) => ({ formato: v.formato, tituloPt: v.niveis[0].tamanhoPt })),
      grade: gradeColagem(6, 2.2, cartaz.formato),
      svg: gerarSvgCartaz(cartaz),
    });
    return;
  }
  if (caminho === "/api/grade" && req.method === "POST") {
    const corpo = (await lerJson(req)) as Record<string, unknown>;
    const formato = String(corpo.formato ?? "A3").toUpperCase();
    if (formato !== "A3" && formato !== "A4") throw new Error("formato deve ser A3 ou A4");
    responderJson(res, 200, gradeColagem(
      Number(corpo.larguraMuroM), Number(corpo.alturaMuroM), formato,
      corpo.sobreposicaoCm === undefined ? 3 : Number(corpo.sobreposicaoCm),
    ));
    return;
  }
  responderJson(res, 404, { ok: false, erro: "rota não encontrada neste muro" });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 833 — muro pronto em http://127.0.0.1:${porta} (só nesta máquina; Ctrl+C recolhe o balde)`);
  });
  return servidor;
}
