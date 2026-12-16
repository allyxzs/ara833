// demo.ts — show fictício fixo do ARA 833 (determinístico, offline).

import { checarCartaz, gradeColagem, hierarquia, versoes } from "./cartaz.ts";
import type { Cartaz } from "./cartaz.ts";

export const CARTAZ_DEMO: Cartaz = {
  titulo: "Noite do Lambe",
  subtitulo: "forró, xilogravura e feira de rua",
  local: "Praça do Mercado",
  data: "SÁB 20 DEZ",
  hora: "19H",
  chamada: "entrada gratuita",
  corFundo: "#f4e9c8",
  corTexto: "#1d1a16",
  corDestaque: "#c93b2a",
  formato: "A3",
  distanciaAlvoM: 8,
};

export const MURO_DEMO = { larguraM: 6, alturaM: 2.2 };

export function dadosDemo() {
  return {
    cartaz: CARTAZ_DEMO,
    hierarquia: hierarquia(CARTAZ_DEMO),
    checagens: checarCartaz(CARTAZ_DEMO),
    versoes: versoes(CARTAZ_DEMO).map((v) => ({
      formato: v.formato,
      tituloPt: v.niveis[0].tamanhoPt,
      tituloDistanciaM: v.niveis[0].distanciaLeituraM,
    })),
    grade: gradeColagem(MURO_DEMO.larguraM, MURO_DEMO.alturaM, CARTAZ_DEMO.formato),
    muro: MURO_DEMO,
  };
}

export function relatorioDemo(): string {
  const d = dadosDemo();
  const linhas: string[] = [
    `ARA 833 · Cartazes & Lambe-lambes — demo: "${CARTAZ_DEMO.titulo}" (${CARTAZ_DEMO.formato}, alvo de leitura ${CARTAZ_DEMO.distanciaAlvoM} m)`,
    "",
    "Hierarquia tipográfica:",
  ];
  for (const n of d.hierarquia) {
    linhas.push(
      `  ${n.nivel.padEnd(11)} ${String(n.tamanhoPt).padStart(3)}pt · letra de ${n.alturaLetraMm} mm · lê-se a ${n.distanciaLeituraM} m · "${n.linhas.join(" / ")}"`,
    );
  }
  linhas.push("", "Checagens de rua:");
  for (const c of d.checagens) linhas.push(`  [${c.nivel}] ${c.mensagem}`);
  linhas.push(
    "",
    `Versões: A3 título ${d.versoes[0].tituloPt}pt (lê a ${d.versoes[0].tituloDistanciaM} m) · A4 título ${d.versoes[1].tituloPt}pt (lê a ${d.versoes[1].tituloDistanciaM} m)`,
    `Grade no muro de ${MURO_DEMO.larguraM} m × ${MURO_DEMO.alturaM} m: ${d.grade.colunas} colunas × ${d.grade.fileiras} fileiras = ${d.grade.totalCartazes} cartazes, ${d.grade.areaPapelM2} m² de papel, ~${d.grade.colaLitros} L de cola, ~${d.grade.tempoColagemMin} min de brocha.`,
    "",
    "Tudo local: nenhum cartaz sai desta máquina sem você imprimir.",
  );
  return linhas.join("\n") + "\n";
}
