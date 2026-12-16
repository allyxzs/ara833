<p align="center">
  <img src="assets/logo.svg" width="180" alt="Cartaz colado em muro de tijolos, com brocha e balde de cola">
</p>

<h1 align="center">ARA 833 — Cartazes &amp; Lambe-lambes</h1>

<p align="center"><em>Quem passa de longe lê o título. Quem para, lê o resto.</em></p>

<p align="center">
  <img src="assets/demo.gif" width="820" alt="O cartaz novo descendo para o muro de tijolos, com a cola escorrendo e a brocha no balde">
</p>

<p align="center">
  <img src="assets/print.png" width="820" alt="Muro de tijolos do ARA 833 com lambe-lambes sobrepostos, o cartaz Noite do Lambe no meio e o balde de cola na calçada">
</p>

O **Cartazes &amp; Lambe-lambes** monta pôsteres de rua, shows e
campanhas **100% na sua máquina**: **hierarquia tipográfica calculada**
(o título desce de corpo até caber, o resto obedece), **legibilidade à
distância** de cada linha, **contraste WCAG** entre tinta, papel e
destaque, **versões A3/A4 em SVG** prontas para imprimir e a **grade de
colagem** do muro — quantos cartazes, quanto papel, quanta cola, quanto
tempo de brocha. TypeScript no Node 22+ (type stripping nativo), zero
dependências, sem nuvem, sem conta, sem telemetria.

É o agente **833** da família ARA, na leva **8xx Criação &amp; Mídia**.

## O show de demonstração

`./bin/ara833 demo` monta o cartaz fictício **"Noite do Lambe"** em A3,
com alvo de leitura de 8 m. Valores conferidos, sempre os mesmos em
qualquer máquina:

| Nível | Corpo | Altura da letra | Lê-se a |
|---|---|---|---|
| título | 150pt | 37 mm | **9,3 m** |
| subtítulo | 54pt | 13,3 mm | 3,3 m |
| data · hora · local | 40pt | 9,9 mm | 2,5 m |
| chamada | 34pt | 8,4 mm | 2,1 m |

- **Contraste** tinta/papel de **14,31:1** (o WCAG AA pede 4,5:1) e
  destaque/papel de 4,18:1 — as 5 checagens da demo passam.
- **Versões:** no A4 o mesmo título cai para 106pt e lê-se a 6,5 m — é o
  A3 dividido por √2, como manda a série A.
- **Grade no muro de 6 m × 2,2 m:** 22 colunas × 5 fileiras = **110
  cartazes A3**, 13,72 m² de papel, ~1,2 L de cola e ~275 min de brocha
  (sobreposição de 3 cm entre um lambe e outro).
- A regra de legibilidade adotada: 25,4 mm de altura de letra ≈ 6 m de
  leitura confortável na calçada — estimativa de planejamento, não
  garantia: sol, chuva e pressa de quem passa contam também.

<p align="center">
  <img src="assets/grafico.svg" width="820" alt="Distância de leitura de cada nível tipográfico do cartaz da demo, com a marca do alvo de 8 metros, gerada pelo próprio código">
</p>

## Como rodar

Pré-requisito: Node 22.18+ (TypeScript com type stripping nativo, nada
para instalar).

```bash
./bin/ara833 demo                                  # o show fictício, conferido
./bin/ara833 serve                                 # muro em http://127.0.0.1:8330/
./bin/ara833 legibilidade exemplo/cartaz-show.json # hierarquia + checagens
./bin/ara833 cartaz exemplo/cartaz-show.json --svg cartaz.svg
./bin/ara833 grade 6 2.2                           # grade A3 num muro de 6 m × 2,2 m
./bin/ara833 grade 6 2.2 A4
./bin/ara833 grafico assets/grafico.svg
make check                                         # testes + gráfico byte a byte
```

Sem arquivo, `cartaz` e `legibilidade` usam a demo. O formato do seu
cartaz é o de `exemplo/cartaz-show.json`: título, subtítulo, local,
data, hora, chamada, cores `#rrggbb`, formato A3/A4 e distância-alvo.

## O muro (interface web)

`serve` abre um **muro de tijolos** com lambe-lambes velhos sobrepostos
e o seu cartaz novo colado por cima, ainda com a cola escorrendo. Na
**prancheta de quem cola** você edita título, data, cores, formato e a
distância de leitura; o botão **"Passar a brocha e colar"** confere
legibilidade, contraste e grade, e devolve a **conferência do muro**.
O **balde de cola** encostado na calçada mexe a brocha ao clique. Tudo
em `127.0.0.1:8330`, sem rede externa.

## API local

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara833","porta":8330}` |
| `GET /api/demo` | cartaz da demo com hierarquia, checagens, versões e grade |
| `GET /api/cartaz.svg` | SVG do cartaz da demo, no tamanho do formato |
| `POST /api/cartaz` | seu cartaz em JSON → hierarquia, checagens, grade e SVG |
| `POST /api/grade` | `{larguraMuroM, alturaMuroM, formato}` → grade de colagem |

## Testes

```bash
node --test tests/*.test.ts   # ou: make test
```

23 testes cobrem quebra de linhas, corpo que cabe, distância de
leitura, hierarquia, versões A3/A4, contraste, checagens, grade,
validação do JSON, SVG escapado, demo/gráfico determinísticos, CLI e
servidor (health, página, demo, POST e erros).

## Privacidade e bom senso de rua

Nada sai da máquina: sem conta, sem telemetria, sem CDN — o servidor
escuta só em `127.0.0.1`. E o recado de sempre: **cole só onde é
permitido**. Lambe-lambe em muro alheio, poste e ponto de ônibus pode
dar multa e trabalho para quem limpa; muro liberado, tapume autorizado
e quadro de avisos são o caminho.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 allyxzs.
