// main.ts — CLI do ARA 833 Cartazes & Lambe-lambes.
//
//   bin/ara833 demo                    demonstração determinística
//   bin/ara833 serve [--porta N]       muro em http://127.0.0.1:8330
//   bin/ara833 grafico [arquivo]       SVG de legibilidade da demo
//   bin/ara833 cartaz [arq.json] [--svg saida.svg]
//   bin/ara833 legibilidade [arq.json] hierarquia + checagens
//   bin/ara833 grade L A [A3|A4]       grade de colagem no muro (metros)
//   bin/ara833 --help / --version
//
// Sem arquivo, os comandos usam o cartaz fictício da demo.

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { cartazDeJson, checarCartaz, gerarSvgCartaz, gradeColagem, hierarquia } from "./cartaz.ts";
import type { Cartaz, Formato } from "./cartaz.ts";
import { CARTAZ_DEMO, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 833 · Cartazes & Lambe-lambes ${VERSAO}
Quem passa de longe lê o título. Quem para, lê o resto.

Pôsteres de rua, shows e campanhas 100% locais (TypeScript no Node 22+,
zero dependências): hierarquia tipográfica calculada, legibilidade à
distância, contraste WCAG, versões A3/A4 em SVG e grade de colagem.

Uso:
  ./bin/ara833 demo                    demonstração com "Noite do Lambe"
  ./bin/ara833 serve                   muro em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara833 serve --porta 8330
  ./bin/ara833 grafico                 imprime o SVG de legibilidade
  ./bin/ara833 grafico arq.svg         grava o gráfico em arq.svg
  ./bin/ara833 cartaz                  SVG do cartaz da demo (stdout)
  ./bin/ara833 cartaz meu.json --svg cartaz.svg
  ./bin/ara833 legibilidade [arq.json] hierarquia + checagens de rua
  ./bin/ara833 grade 6 2.2             cartazes A3 num muro de 6 m × 2,2 m
  ./bin/ara833 grade 6 2.2 A4
  ./bin/ara833 help                    esta ajuda

Sem arquivo, cartaz/legibilidade usam a demo.
Formato do cartaz: veja exemplo/cartaz-show.json.
Cole só onde é permitido — lambe-lambe em muro alheio pode dar multa.
`;

function carregarCartaz(args: string[]): Cartaz {
  const arquivo = args.find((a) => !a.startsWith("--") && a.endsWith(".json"));
  if (!arquivo) return CARTAZ_DEMO;
  return cartazDeJson(JSON.parse(readFileSync(arquivo, "utf-8")));
}

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "versao":
        console.log(`ara833-cartazes-e-lambe-lambes ${VERSAO}`);
        return 0;
      case "demo":
        process.stdout.write(relatorioDemo());
        return 0;
      case "grafico": {
        const destino = args.find((a) => !a.startsWith("--"));
        if (destino) {
          writeFileSync(destino, gerarGrafico());
          console.log(`gráfico gravado em ${destino}`);
        } else {
          process.stdout.write(gerarGrafico());
        }
        return 0;
      }
      case "serve":
      case "servir": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          console.error("erro: porta inválida");
          return 2;
        }
        servir(porta);
        return 0;
      }
      case "cartaz": {
        const cartaz = carregarCartaz(args);
        const i = args.indexOf("--svg");
        if (i >= 0 && args[i + 1]) {
          writeFileSync(args[i + 1], gerarSvgCartaz(cartaz));
          console.log(`cartaz ${cartaz.formato} gravado em ${args[i + 1]}`);
        } else {
          process.stdout.write(gerarSvgCartaz(cartaz));
        }
        return 0;
      }
      case "legibilidade": {
        const cartaz = carregarCartaz(args);
        console.log(`"${cartaz.titulo}" (${cartaz.formato}, alvo ${cartaz.distanciaAlvoM} m)`);
        for (const n of hierarquia(cartaz)) {
          console.log(`  ${n.nivel.padEnd(11)} ${n.tamanhoPt}pt · lê-se a ${n.distanciaLeituraM} m`);
        }
        const checagens = checarCartaz(cartaz);
        for (const c of checagens) console.log(`  [${c.nivel}] ${c.mensagem}`);
        return checagens.some((c) => c.nivel === "erro") ? 1 : 0;
      }
      case "grade": {
        const largura = Number(args[0]);
        const altura = Number(args[1]);
        const formato = (args[2] ?? "A3").toUpperCase() as Formato;
        if (formato !== "A3" && formato !== "A4") throw new Error("formato deve ser A3 ou A4");
        const g = gradeColagem(largura, altura, formato);
        console.log(
          `Muro de ${largura} m × ${altura} m com cartazes ${formato}: ${g.colunas} colunas × ${g.fileiras} fileiras = ${g.totalCartazes} cartazes\n` +
          `  papel ${g.areaPapelM2} m² · cola ~${g.colaLitros} L · brocha ~${g.tempoColagemMin} min · sobra ${g.sobraLarguraCm} cm × ${g.sobraAlturaCm} cm`,
        );
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
        return 2;
    }
  } catch (erro) {
    console.error(`erro: ${(erro as Error).message}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
