// cartaz.ts — núcleo do ARA 833 Cartazes & Lambe-lambes.
//
// Pôster de rua com hierarquia tipográfica calculada, checagem de
// legibilidade à distância, contraste WCAG, versões A3/A4 e grade de
// colagem no muro. Tudo determinístico, zero dependências, sem rede.

export type Formato = "A3" | "A4";

export interface Cartaz {
  titulo: string;
  subtitulo: string;
  local: string;
  data: string;
  hora: string;
  chamada: string;
  corFundo: string;
  corTexto: string;
  corDestaque: string;
  formato: Formato;
  distanciaAlvoM: number;
}

export const FORMATOS: Record<Formato, { larguraMm: number; alturaMm: number }> = {
  A3: { larguraMm: 297, alturaMm: 420 },
  A4: { larguraMm: 210, alturaMm: 297 },
};

export interface NivelTipografico {
  nivel: "titulo" | "subtitulo" | "informacao" | "chamada";
  texto: string;
  tamanhoPt: number;
  alturaLetraMm: number;
  distanciaLeituraM: number;
  linhas: string[];
}

export interface Checagem {
  nivel: "ok" | "aviso" | "erro";
  mensagem: string;
}

const HEX = /^#[0-9a-fA-F]{6}$/;

function textoDe(valor: unknown, campo: string, obrigatorio = false): string {
  if (valor === undefined || valor === null) {
    if (obrigatorio) throw new Error(`campo obrigatório ausente: ${campo}`);
    return "";
  }
  if (typeof valor !== "string") throw new Error(`campo ${campo} deve ser texto`);
  const limpo = valor.trim();
  if (obrigatorio && limpo === "") throw new Error(`campo obrigatório vazio: ${campo}`);
  return limpo;
}

function corDe(valor: unknown, campo: string, padrao: string): string {
  if (valor === undefined || valor === null) return padrao;
  if (typeof valor !== "string" || !HEX.test(valor.trim())) {
    throw new Error(`campo ${campo} deve ser cor #rrggbb`);
  }
  return valor.trim().toLowerCase();
}

/** Valida e normaliza um cartaz vindo de JSON (arquivo ou POST). */
export function cartazDeJson(bruto: unknown): Cartaz {
  if (typeof bruto !== "object" || bruto === null || Array.isArray(bruto)) {
    throw new Error("cartaz deve ser um objeto JSON");
  }
  const o = bruto as Record<string, unknown>;
  const formatoBruto = o.formato === undefined ? "A3" : String(o.formato).toUpperCase();
  if (formatoBruto !== "A3" && formatoBruto !== "A4") {
    throw new Error("formato deve ser A3 ou A4");
  }
  const distancia = o.distanciaAlvoM === undefined ? 8 : Number(o.distanciaAlvoM);
  if (!Number.isFinite(distancia) || distancia <= 0 || distancia > 200) {
    throw new Error("distanciaAlvoM deve estar entre 0 e 200 metros");
  }
  return {
    titulo: textoDe(o.titulo, "titulo", true),
    subtitulo: textoDe(o.subtitulo, "subtitulo"),
    local: textoDe(o.local, "local"),
    data: textoDe(o.data, "data"),
    hora: textoDe(o.hora, "hora"),
    chamada: textoDe(o.chamada, "chamada"),
    corFundo: corDe(o.corFundo, "corFundo", "#f4e9c8"),
    corTexto: corDe(o.corTexto, "corTexto", "#1d1a16"),
    corDestaque: corDe(o.corDestaque, "corDestaque", "#c93b2a"),
    formato: formatoBruto,
    distanciaAlvoM: distancia,
  };
}

/** Quebra texto em linhas de no máximo `maxCaracteres` (palavra inteira). */
export function quebrarLinhas(texto: string, maxCaracteres: number): string[] {
  const palavras = texto.trim().split(/\s+/).filter(Boolean);
  if (palavras.length === 0) return [];
  const linhas: string[] = [];
  let atual = "";
  for (const palavra of palavras) {
    if (atual === "") atual = palavra;
    else if (atual.length + 1 + palavra.length <= maxCaracteres) atual += " " + palavra;
    else {
      linhas.push(atual);
      atual = palavra;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

// Largura média de um caractere maiúsculo condensado ≈ 0,58 × corpo.
// Corpo em pt → mm: pt × 0,3528. Margem lateral: 10% da largura.
function caracteresPorLinha(larguraMm: number, tamanhoPt: number): number {
  const utilMm = larguraMm * 0.8;
  const larguraCharMm = tamanhoPt * 0.3528 * 0.58;
  return Math.max(4, Math.floor(utilMm / larguraCharMm));
}

/**
 * Maior corpo (pt) em que o texto cabe em até `maxLinhas`, descendo de
 * `tetoPt` até `pisoPt`. É a hierarquia: título manda, o resto obedece.
 */
export function tamanhoQueCabe(
  texto: string,
  larguraMm: number,
  maxLinhas: number,
  tetoPt: number,
  pisoPt: number,
): { tamanhoPt: number; linhas: string[] } {
  for (let pt = tetoPt; pt >= pisoPt; pt -= 2) {
    const linhas = quebrarLinhas(texto.toUpperCase(), caracteresPorLinha(larguraMm, pt));
    if (linhas.length <= maxLinhas) return { tamanhoPt: pt, linhas };
  }
  return {
    tamanhoPt: pisoPt,
    linhas: quebrarLinhas(texto.toUpperCase(), caracteresPorLinha(larguraMm, pisoPt)),
  };
}

/**
 * Distância máxima de leitura confortável (m) para um corpo em pt.
 * Regra de sinalização adotada: 25,4 mm de altura de letra ≈ 6 m de
 * leitura confortável na calçada (entre o mínimo e o ideal das tabelas);
 * altura de caixa-alta ≈ 0,7 × corpo.
 */
export function distanciaLeituraM(tamanhoPt: number): number {
  const alturaLetraMm = tamanhoPt * 0.3528 * 0.7;
  return Math.round(alturaLetraMm * 0.25 * 10) / 10;
}

export function hierarquia(cartaz: Cartaz): NivelTipografico[] {
  const { larguraMm } = FORMATOS[cartaz.formato];
  const escala = cartaz.formato === "A3" ? 1 : 1 / Math.SQRT2;
  const montar = (
    nivel: NivelTipografico["nivel"],
    texto: string,
    maxLinhas: number,
    teto: number,
    piso: number,
  ): NivelTipografico => {
    const { tamanhoPt, linhas } = tamanhoQueCabe(
      texto, larguraMm, maxLinhas, Math.round(teto * escala), Math.round(piso * escala),
    );
    return {
      nivel,
      texto,
      tamanhoPt,
      alturaLetraMm: Math.round(tamanhoPt * 0.3528 * 0.7 * 10) / 10,
      distanciaLeituraM: distanciaLeituraM(tamanhoPt),
      linhas,
    };
  };
  const info = [cartaz.data, cartaz.hora, cartaz.local].filter(Boolean).join(" · ");
  const niveis: NivelTipografico[] = [montar("titulo", cartaz.titulo, 3, 150, 40)];
  if (cartaz.subtitulo) niveis.push(montar("subtitulo", cartaz.subtitulo, 2, 54, 18));
  if (info) niveis.push(montar("informacao", info, 2, 40, 14));
  if (cartaz.chamada) niveis.push(montar("chamada", cartaz.chamada, 1, 34, 12));
  return niveis;
}

function luminancia(hex: string): number {
  const canal = (i: number): number => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
}

/** Razão de contraste WCAG entre duas cores #rrggbb (1 a 21). */
export function contraste(corA: string, corB: string): number {
  const [maior, menor] = [luminancia(corA), luminancia(corB)].sort((a, b) => b - a);
  return Math.round(((maior + 0.05) / (menor + 0.05)) * 100) / 100;
}

/** Checagens de rua: o que se lê de longe, o que só de perto, o que falta. */
export function checarCartaz(cartaz: Cartaz): Checagem[] {
  const checagens: Checagem[] = [];
  const niveis = hierarquia(cartaz);
  const titulo = niveis[0];
  const palavras = cartaz.titulo.trim().split(/\s+/).length;

  if (palavras > 7) {
    checagens.push({ nivel: "aviso", mensagem: `título com ${palavras} palavras: lambe-lambe bom se lê em até 7 — encurte ou vire subtítulo` });
  } else {
    checagens.push({ nivel: "ok", mensagem: `título com ${palavras} palavra(s), direto ao ponto` });
  }

  if (titulo.distanciaLeituraM >= cartaz.distanciaAlvoM) {
    checagens.push({ nivel: "ok", mensagem: `título legível a ${titulo.distanciaLeituraM} m (alvo: ${cartaz.distanciaAlvoM} m)` });
  } else {
    checagens.push({ nivel: "erro", mensagem: `título só se lê a ${titulo.distanciaLeituraM} m, abaixo do alvo de ${cartaz.distanciaAlvoM} m — título mais curto, formato maior ou alvo menor` });
  }

  const razao = contraste(cartaz.corTexto, cartaz.corFundo);
  if (razao >= 4.5) {
    checagens.push({ nivel: "ok", mensagem: `contraste texto/fundo de ${razao}:1 (WCAG AA pede 4,5:1)` });
  } else if (razao >= 3) {
    checagens.push({ nivel: "aviso", mensagem: `contraste de ${razao}:1 só passa para letra grande — o miúdo vai sumir no sol` });
  } else {
    checagens.push({ nivel: "erro", mensagem: `contraste de ${razao}:1 é baixo demais para a rua (mínimo prático 4,5:1)` });
  }

  const razaoDestaque = contraste(cartaz.corDestaque, cartaz.corFundo);
  checagens.push(razaoDestaque >= 3
    ? { nivel: "ok", mensagem: `cor de destaque se separa do fundo (${razaoDestaque}:1)` }
    : { nivel: "aviso", mensagem: `cor de destaque quase some no fundo (${razaoDestaque}:1)` });

  if (!cartaz.data) checagens.push({ nivel: "erro", mensagem: "sem data: cartaz de show/campanha sem quando é só enfeite" });
  if (!cartaz.local) checagens.push({ nivel: "erro", mensagem: "sem local: quem lê não sabe para onde ir" });
  if (cartaz.data && cartaz.local) {
    checagens.push({ nivel: "ok", mensagem: "data e local presentes na faixa de informação" });
  }
  if (!cartaz.subtitulo) {
    checagens.push({ nivel: "aviso", mensagem: "sem subtítulo: uma linha de contexto ajuda quem parou para ler" });
  }
  return checagens;
}

export interface GradeColagem {
  formato: Formato;
  colunas: number;
  fileiras: number;
  totalCartazes: number;
  areaPapelM2: number;
  colaLitros: number;
  tempoColagemMin: number;
  sobraLarguraCm: number;
  sobraAlturaCm: number;
}

/**
 * Quantos cartazes cobrem um muro, com sobreposição de lambe-lambe
 * (um cobre a borda do outro). Cola: ~0,09 L/m² de papel; tempo:
 * ~2,5 min por cartaz colado com brocha, sem contar o deslocamento.
 */
export function gradeColagem(
  larguraMuroM: number,
  alturaMuroM: number,
  formato: Formato,
  sobreposicaoCm = 3,
): GradeColagem {
  if (!(larguraMuroM > 0) || !(alturaMuroM > 0)) throw new Error("muro precisa de largura e altura positivas");
  if (sobreposicaoCm < 0 || sobreposicaoCm > 15) throw new Error("sobreposição entre 0 e 15 cm");
  const { larguraMm, alturaMm } = FORMATOS[formato];
  const passoL = larguraMm / 10 - sobreposicaoCm;
  const passoA = alturaMm / 10 - sobreposicaoCm;
  const muroLcm = larguraMuroM * 100;
  const muroAcm = alturaMuroM * 100;
  const colunas = Math.max(1, Math.floor((muroLcm - larguraMm / 10) / passoL) + 1);
  const fileiras = Math.max(1, Math.floor((muroAcm - alturaMm / 10) / passoA) + 1);
  const total = colunas * fileiras;
  const areaPapel = total * (larguraMm / 1000) * (alturaMm / 1000);
  return {
    formato,
    colunas,
    fileiras,
    totalCartazes: total,
    areaPapelM2: Math.round(areaPapel * 100) / 100,
    colaLitros: Math.round(areaPapel * 0.09 * 10) / 10,
    tempoColagemMin: Math.round(total * 2.5),
    sobraLarguraCm: Math.round((muroLcm - (larguraMm / 10 + (colunas - 1) * passoL)) * 10) / 10,
    sobraAlturaCm: Math.round((muroAcm - (alturaMm / 10 + (fileiras - 1) * passoA)) * 10) / 10,
  };
}

/** A mesma arte nos dois formatos: o A4 é o A3 dividido por √2. */
export function versoes(cartaz: Cartaz): { formato: Formato; niveis: NivelTipografico[] }[] {
  return (["A3", "A4"] as Formato[]).map((formato) => ({
    formato,
    niveis: hierarquia({ ...cartaz, formato }),
  }));
}

function escapar(texto: string): string {
  return texto
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const num = (n: number): string => String(Math.round(n * 10) / 10);

/** Cartaz em SVG (viewBox em mm, pronto para imprimir no formato). */
export function gerarSvgCartaz(cartaz: Cartaz): string {
  const { larguraMm: L, alturaMm: A } = FORMATOS[cartaz.formato];
  const niveis = hierarquia(cartaz);
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${L}mm" height="${A}mm" viewBox="0 0 ${L} ${A}" role="img" aria-label="Cartaz ${escapar(cartaz.titulo)}">`,
    `<rect width="${L}" height="${A}" fill="${cartaz.corFundo}"/>`,
    `<rect x="6" y="6" width="${L - 12}" height="${A - 12}" fill="none" stroke="${cartaz.corTexto}" stroke-width="1.2"/>`,
    `<rect x="0" y="0" width="${L}" height="${num(A * 0.055)}" fill="${cartaz.corDestaque}"/>`,
  ];
  let y = A * 0.16;
  for (const nivel of niveis) {
    const corpoMm = nivel.tamanhoPt * 0.3528;
    const cor = nivel.nivel === "titulo" ? cartaz.corTexto
      : nivel.nivel === "chamada" ? cartaz.corDestaque : cartaz.corTexto;
    if (nivel.nivel === "informacao") {
      partes.push(`<rect x="${num(L * 0.08)}" y="${num(y - corpoMm * 1.15)}" width="${num(L * 0.84)}" height="${num(corpoMm * (nivel.linhas.length + 0.7))}" fill="${cartaz.corDestaque}"/>`);
    }
    for (const linha of nivel.linhas) {
      const corLinha = nivel.nivel === "informacao" ? cartaz.corFundo : cor;
      partes.push(
        `<text x="${num(L / 2)}" y="${num(y)}" text-anchor="middle" font-family="'Arial Narrow', Arial, sans-serif" font-weight="${nivel.nivel === "subtitulo" ? "normal" : "bold"}" font-size="${num(corpoMm)}" letter-spacing="${nivel.nivel === "titulo" ? "0.5" : "0.2"}" fill="${corLinha}">${escapar(linha)}</text>`,
      );
      y += corpoMm * 1.12;
    }
    y += A * (nivel.nivel === "titulo" ? 0.055 : 0.04);
  }
  partes.push(
    `<rect x="0" y="${num(A * 0.945)}" width="${L}" height="${num(A * 0.055)}" fill="${cartaz.corTexto}"/>`,
    `<text x="${num(L / 2)}" y="${num(A * 0.982)}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${num(A * 0.026)}" letter-spacing="1.5" fill="${cartaz.corFundo}">ARA 833 · CARTAZES &amp; LAMBE-LAMBES</text>`,
    "</svg>",
  );
  return partes.join("\n") + "\n";
}
