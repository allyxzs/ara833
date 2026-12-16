#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 833 com PIL.

Desenha o muro de tijolos com lambe-lambes sobrepostos, o cartaz novo
sendo colado e o balde de cola com brocha. Determinístico.
"""
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
L, A = 1100, 680

TIJOLO = (138, 74, 56)
ARGAMASSA = (110, 58, 44)
PAPEL = (244, 233, 200)
TINTA = (29, 26, 22)
VERMELHO = (201, 59, 42)
VERDE = (29, 111, 92)


def fonte(tamanho, negrito=False):
    nomes = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if negrito
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if negrito
        else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for nome in nomes:
        if os.path.exists(nome):
            return ImageFont.truetype(nome, tamanho)
    return ImageFont.load_default()


def muro(d):
    d.rectangle([0, 0, L, A], fill=TIJOLO)
    for y in range(0, A, 44):
        d.line([0, y, L, y], fill=ARGAMASSA, width=4)
        desloc = 55 if (y // 44) % 2 else 0
        for x in range(desloc, L, 110):
            d.line([x, y, x, y + 44], fill=ARGAMASSA, width=4)
    # calçada
    d.rectangle([0, A - 64, L, A], fill=(110, 106, 99))
    d.rectangle([0, A - 70, L, A - 64], fill=(76, 72, 65))
    for x in range(0, L, 122):
        d.line([x, A - 64, x, A], fill=(93, 89, 82), width=4)


def cartaz(base, caixa, fundo, linhas, faixa=True, rotacao=0):
    x0, y0, x1, y1 = caixa
    w, h = x1 - x0, y1 - y0
    folha = Image.new("RGBA", (w + 24, h + 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(folha)
    d.rectangle([16, 18, w + 16, h + 18], fill=(0, 0, 0, 90))
    d.rectangle([8, 8, w + 8, h + 8], fill=fundo, outline=TINTA, width=3)
    if faixa:
        d.rectangle([8, 8, w + 8, 8 + max(14, h // 14)], fill=VERMELHO)
    y = 8 + h // 7
    for texto, tamanho, cor in linhas:
        f = fonte(tamanho, negrito=True)
        largura = d.textlength(texto, font=f)
        d.text((8 + (w - largura) / 2, y), texto, font=f, fill=cor)
        y += int(tamanho * 1.25)
    if rotacao:
        folha = folha.rotate(rotacao, expand=True, resample=Image.BICUBIC)
    base.paste(folha, (x0 - 12, y0 - 12), folha)


def balde(d, cx, base_y, brocha_angulo=0):
    # brocha
    import math
    rad = math.radians(brocha_angulo)
    topo = (cx + 52 + int(70 * math.sin(rad)), base_y - 168 - int(20 * math.cos(rad)))
    d.line([cx + 52, base_y - 92, topo[0], topo[1]], fill=(160, 106, 53), width=13)
    d.polygon([(topo[0] - 16, topo[1]), (topo[0] + 16, topo[1]),
               (topo[0] + 22, topo[1] + 40), (topo[0] - 22, topo[1] + 40)],
              fill=(216, 196, 145), outline=(138, 116, 64))
    # corpo do balde
    d.polygon([(cx - 62, base_y - 96), (cx + 62, base_y - 96),
               (cx + 50, base_y), (cx - 50, base_y)],
              fill=(154, 160, 166), outline=(93, 98, 104))
    d.rectangle([cx - 62, base_y - 104, cx + 62, base_y - 92], fill=(233, 223, 194),
                outline=(93, 98, 104))
    d.rectangle([cx - 34, base_y - 66, cx + 34, base_y - 26], fill=PAPEL, outline=TINTA, width=2)
    f = fonte(19, negrito=True)
    d.text((cx - d.textlength("COLA", font=f) / 2, base_y - 60), "COLA", font=f, fill=TINTA)
    f2 = fonte(13, negrito=True)
    d.text((cx - d.textlength("DE LAMBE", font=f2) / 2, base_y - 38), "DE LAMBE", font=f2, fill=TINTA)


def cena(progresso=1.0, brocha=0):
    """progresso 0..1: o cartaz novo desce e a cola escorre."""
    img = Image.new("RGB", (L, A), TIJOLO)
    d = ImageDraw.Draw(img)
    muro(d)
    # placa
    d.rectangle([30, 26, 560, 104], fill=PAPEL, outline=TINTA, width=3)
    d.text((48, 38), "ARA 833 · CARTAZES", font=fonte(34, negrito=True), fill=TINTA)
    d.text((48, 74), "& lambe-lambes — quem passa de longe lê o título",
           font=fonte(17), fill=(90, 74, 51))
    # lambe-lambes velhos
    cartaz(img, (46, 300, 236, 540), (217, 228, 208),
           [("FEIRA DE", 34, (35, 64, 46)), ("TROCAS", 34, (35, 64, 46)),
            ("DOM · 9H", 20, (35, 64, 46))], faixa=False, rotacao=3)
    cartaz(img, (820, 150, 1006, 390), (207, 219, 232),
           [("CINEMA", 36, (29, 51, 80)), ("NA PRAÇA", 36, (29, 51, 80)),
            ("SEX · 20H", 20, (29, 51, 80))], faixa=False, rotacao=-2.4)
    # cartaz novo descendo para o lugar
    dy = int((1 - progresso) * -160)
    cartaz(img, (330, 150 + dy, 690, 590 + dy), PAPEL,
           [("NOITE", 76, TINTA), ("DO LAMBE", 76, TINTA),
            ("forró e xilogravura", 24, (90, 74, 51)),
            ("SÁB 20 DEZ · 19H", 30, VERMELHO),
            ("PRAÇA DO MERCADO", 28, TINTA),
            ("ENTRADA GRATUITA", 22, VERDE)], rotacao=0.7)
    if progresso > 0.55:  # cola escorrendo
        d2 = ImageDraw.Draw(img, "RGBA")
        altura = int((progresso - 0.55) / 0.45 * 190)
        d2.rounded_rectangle([392, 196, 420, 196 + altura], radius=14,
                             fill=(244, 233, 200, 170))
    balde(ImageDraw.Draw(img), 950, A - 58, brocha_angulo=brocha)
    return img


def main():
    assets = os.path.join(RAIZ, "assets")
    os.makedirs(assets, exist_ok=True)
    cena(1.0, brocha=14).save(os.path.join(assets, "print.png"))
    quadros = [cena(p / 11, brocha=int(26 * (p / 11)) - 8) for p in range(12)]
    quadros += [quadros[-1]] * 4
    quadros[0].save(os.path.join(assets, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=140, loop=0)
    print("print.png e demo.gif gerados em assets/")


if __name__ == "__main__":
    main()
