// grafico.ts — assets/grafico.svg gerado pelo próprio código:
// distância de leitura de cada nível tipográfico da demo, com o alvo.

import { dadosDemo, CARTAZ_DEMO } from "./demo.ts";

const CORES: Record<string, string> = {
  titulo: "#c93b2a",
  subtitulo: "#1d6f5c",
  informacao: "#1d1a16",
  chamada: "#d98a1f",
};
const ROTULOS: Record<string, string> = {
  titulo: "título",
  subtitulo: "subtítulo",
  informacao: "data · hora · local",
  chamada: "chamada",
};

export function gerarGrafico(): string {
  const { hierarquia } = dadosDemo();
  const L = 880;
  const A = 420;
  const margemE = 190;
  const margemD = 90;
  const topo = 78;
  const passo = 72;
  const maximo = Math.max(CARTAZ_DEMO.distanciaAlvoM, ...hierarquia.map((n) => n.distanciaLeituraM)) * 1.15;
  const escala = (L - margemE - margemD) / maximo;
  const xAlvo = margemE + CARTAZ_DEMO.distanciaAlvoM * escala;
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}" viewBox="0 0 ${L} ${A}" role="img" aria-label="Distância de leitura por nível tipográfico do cartaz da demo">`,
    `<rect width="${L}" height="${A}" fill="#f4e9c8"/>`,
    `<text x="36" y="42" font-family="Georgia, serif" font-size="26" font-weight="bold" fill="#1d1a16">De quantos metros se lê cada linha?</text>`,
    `<text x="36" y="66" font-family="Arial, sans-serif" font-size="14" fill="#5a4a33">Cartaz "${CARTAZ_DEMO.titulo}" em ${CARTAZ_DEMO.formato} — regra de sinalização: 25,4 mm de letra ≈ 6 m de leitura confortável</text>`,
  ];
  hierarquia.forEach((n, i) => {
    const y = topo + i * passo;
    const largura = Math.round(n.distanciaLeituraM * escala * 10) / 10;
    partes.push(
      `<text x="${margemE - 14}" y="${y + 26}" text-anchor="end" font-family="Arial, sans-serif" font-size="15" fill="#1d1a16">${ROTULOS[n.nivel]}</text>`,
      `<rect x="${margemE}" y="${y}" width="${largura}" height="38" fill="${CORES[n.nivel]}"/>`,
      `<text x="${margemE + largura + 10}" y="${y + 26}" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#1d1a16">${String(n.distanciaLeituraM).replace(".", ",")} m</text>`,
      `<text x="${margemE + 8}" y="${y + 26}" font-family="Arial, sans-serif" font-size="13" fill="#f4e9c8">${n.tamanhoPt}pt</text>`,
    );
  });
  const baseY = topo + hierarquia.length * passo;
  partes.push(
    `<line x1="${Math.round(xAlvo * 10) / 10}" y1="${topo - 12}" x2="${Math.round(xAlvo * 10) / 10}" y2="${baseY - 18}" stroke="#1d1a16" stroke-width="2" stroke-dasharray="6 5"/>`,
    `<text x="${Math.round(xAlvo * 10) / 10}" y="${baseY + 6}" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#1d1a16">alvo: ${CARTAZ_DEMO.distanciaAlvoM} m</text>`,
    `<text x="36" y="${A - 18}" font-family="Arial, sans-serif" font-size="12" fill="#5a4a33">ARA 833 · Cartazes &amp; Lambe-lambes — gráfico gerado pelo próprio código (comando grafico)</text>`,
    "</svg>",
  );
  return partes.join("\n") + "\n";
}
