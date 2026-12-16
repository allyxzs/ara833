// pagina.ts — o muro de tijolos do ARA 833: lambe-lambes sobrepostos,
// balde de cola com brocha, e o cartaz novo sendo colado no meio.

export const PAGINA_HTML = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 833 — Cartazes &amp; Lambe-lambes</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Georgia, "Times New Roman", serif; color: #1d1a16; }
  /* Muro: tijolos aparentes com argamassa, fileira sim fileira deslocada. */
  .muro {
    min-height: 100vh; padding: 26px 22px 90px; position: relative; overflow: hidden;
    background-color: #8a4a38;
    background-image:
      linear-gradient(335deg, rgba(0,0,0,.28) 23px, transparent 23px),
      linear-gradient(155deg, rgba(255,235,210,.14) 23px, transparent 23px),
      linear-gradient(335deg, rgba(0,0,0,.28) 23px, transparent 23px),
      linear-gradient(155deg, rgba(255,235,210,.14) 23px, transparent 23px);
    background-size: 58px 58px;
    background-position: 0 2px, 4px 35px, 29px 31px, 34px 6px;
  }
  .muro::after { /* calçada */
    content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 64px;
    background: repeating-linear-gradient(90deg, #6e6a63 0 118px, #5d5952 118px 122px),
                linear-gradient(#7c776e, #5d5952);
    border-top: 6px solid #4c4841;
  }
  header.placa {
    display: inline-block; background: #f4e9c8; border: 3px solid #1d1a16;
    padding: 10px 18px 12px; transform: rotate(-1.2deg);
    box-shadow: 4px 6px 0 rgba(0,0,0,.35); margin-bottom: 20px; position: relative; z-index: 3;
  }
  header.placa h1 { margin: 0; font-size: 30px; letter-spacing: .5px; text-transform: uppercase; }
  header.placa h1 b { color: #c93b2a; }
  header.placa p { margin: 2px 0 0; font-style: italic; font-size: 15px; }
  .fileira { display: flex; gap: 26px; align-items: flex-start; flex-wrap: wrap; position: relative; z-index: 2; }
  /* Lambe-lambes velhos, já meio rasgados, atrás do novo. */
  .velho {
    width: 168px; padding: 14px 10px; text-align: center; text-transform: uppercase;
    font-family: "Arial Narrow", Arial, sans-serif; font-weight: bold;
    box-shadow: 3px 5px 8px rgba(0,0,0,.45); position: relative;
    clip-path: polygon(0 0, 100% 2%, 98% 88%, 88% 100%, 40% 97%, 12% 100%, 0 92%);
  }
  .velho small { display: block; font-weight: normal; letter-spacing: 1px; margin-top: 6px; }
  .velho.a { background: #d9e4d0; color: #23402e; transform: rotate(-3deg); margin-top: 46px; }
  .velho.b { background: #e8d8b0; color: #5a3a10; transform: rotate(2.4deg); }
  .velho.c { background: #cfdbe8; color: #1d3350; transform: rotate(-1.6deg); margin-top: 70px; }
  /* O cartaz novo, colado por cima, ainda com a cola fresca. */
  .novo {
    width: 330px; background: #f4e9c8; border: 2px solid #1d1a16; padding: 0 0 14px;
    transform: rotate(.7deg); box-shadow: 6px 10px 14px rgba(0,0,0,.5); text-align: center;
    font-family: "Arial Narrow", Arial, sans-serif; position: relative; overflow: hidden;
  }
  .novo .faixa { height: 20px; background: #c93b2a; }
  .novo h2 { margin: 14px 10px 4px; font-size: 52px; line-height: .95; text-transform: uppercase; }
  .novo .sub { margin: 0 14px; font-size: 19px; }
  .novo .info { margin: 14px 18px 0; background: #c93b2a; color: #f4e9c8; font-weight: bold;
    font-size: 20px; padding: 8px 6px; text-transform: uppercase; }
  .novo .chamada { margin: 10px 0 0; color: #c93b2a; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; }
  .novo .cola-escorrendo { position: absolute; top: 20px; left: 26px; width: 26px; height: 0;
    background: rgba(244,233,200,.75); border-radius: 0 0 13px 13px; transition: height .9s ease; }
  .novo.colando .cola-escorrendo { height: 210px; }
  /* Prancheta de quem cola: o formulário. */
  .prancheta {
    width: 340px; background: #fdf6df; border: 2px solid #1d1a16; padding: 16px 18px;
    transform: rotate(-.8deg); box-shadow: 5px 8px 0 rgba(0,0,0,.35);
  }
  .prancheta h3 { margin: 0 0 10px; text-transform: uppercase; font-size: 17px; letter-spacing: 1px; }
  .prancheta label { display: block; font-size: 13px; text-transform: uppercase; letter-spacing: .6px; margin: 9px 0 3px; }
  .prancheta input[type=text], .prancheta select {
    width: 100%; padding: 7px 9px; border: 1.5px solid #1d1a16; background: #fffdf4;
    font-family: inherit; font-size: 16px;
  }
  .prancheta .dupla { display: flex; gap: 10px; } .prancheta .dupla > div { flex: 1; }
  .prancheta input[type=color] { width: 100%; height: 34px; border: 1.5px solid #1d1a16; background: #fffdf4; padding: 2px; }
  .prancheta input[type=range] { width: 100%; accent-color: #c93b2a; }
  button.colar {
    margin-top: 14px; width: 100%; padding: 12px; cursor: pointer;
    background: #c93b2a; color: #f4e9c8; border: 2.5px solid #1d1a16;
    font-family: "Arial Narrow", Arial, sans-serif; font-weight: bold; font-size: 19px;
    text-transform: uppercase; letter-spacing: 1.5px; box-shadow: 3px 4px 0 #1d1a16;
  }
  button.colar:active { transform: translate(2px,3px); box-shadow: 1px 1px 0 #1d1a16; }
  .recibo { width: 340px; background: #f4e9c8; border: 2px dashed #1d1a16; padding: 14px 18px;
    transform: rotate(1deg); box-shadow: 4px 6px 0 rgba(0,0,0,.3); font-size: 15px; }
  .recibo h3 { margin: 0 0 8px; text-transform: uppercase; font-size: 16px; }
  .recibo ul { margin: 0; padding-left: 18px; } .recibo li { margin: 5px 0; }
  .recibo .ok { color: #1d6f5c; } .recibo .aviso { color: #9a6206; } .recibo .erro { color: #c93b2a; font-weight: bold; }
  .recibo table { border-collapse: collapse; margin-top: 10px; width: 100%; font-size: 14px; }
  .recibo td, .recibo th { border-bottom: 1px dotted #8a7a55; padding: 3px 4px; text-align: left; }
  /* Balde de cola com brocha, encostado na calçada. */
  .balde { position: absolute; right: 34px; bottom: 44px; z-index: 4; text-align: center; cursor: pointer; }
  .balde .corpo { width: 118px; height: 96px; margin: 0 auto; position: relative;
    background: linear-gradient(90deg, #7d8288, #b9bec4 30%, #8b9096 70%, #6d7278);
    clip-path: polygon(4% 0, 96% 0, 88% 100%, 12% 100%); border-top: 10px solid #e9dfc2; }
  .balde .rotulo { position: absolute; inset: 30px 16px auto; background: #f4e9c8; border: 1.5px solid #1d1a16;
    font-family: "Arial Narrow", Arial, sans-serif; font-weight: bold; font-size: 13px; padding: 3px 0; text-transform: uppercase; }
  .brocha { position: absolute; right: -16px; top: -58px; width: 26px; height: 84px; transform: rotate(24deg);
    transform-origin: bottom center; transition: transform .45s ease; }
  .brocha .cabo { width: 12px; height: 46px; margin: 0 auto; background: #a06a35; border: 1.5px solid #6e451c; }
  .brocha .cerdas { width: 26px; height: 38px; background: repeating-linear-gradient(90deg, #d8c491 0 3px, #bfa76e 3px 6px);
    border: 1.5px solid #8a7440; clip-path: polygon(8% 0, 92% 0, 100% 100%, 0 100%); }
  .balde:hover .brocha, .balde.mexendo .brocha { transform: rotate(-14deg); }
  .balde p { margin: 6px 0 0; color: #f4e9c8; font-style: italic; font-size: 13px; text-shadow: 1px 1px 2px #000; }
  footer { position: relative; z-index: 3; margin-top: 26px; display: inline-block;
    background: rgba(29,26,22,.82); color: #f4e9c8; padding: 7px 14px; font-size: 14px; }
  @media (max-width: 760px) { .velho { display: none; } .balde { display: none; } }
</style>
</head>
<body>
<div class="muro">
  <header class="placa">
    <h1>ARA 833 · <b>Cartazes</b> &amp; Lambe-lambes</h1>
    <p>Quem passa de longe lê o título. Quem para, lê o resto.</p>
  </header>

  <div class="fileira">
    <div>
      <div class="velho a">Feira de<br>trocas<small>dom · 9h · coreto</small></div>
      <div class="velho c" style="margin-top:26px">Aula de<br>capoeira<small>ter e qui · 18h</small></div>
    </div>

    <article class="novo" id="cartazNovo" aria-label="Prévia do cartaz novo">
      <div class="faixa" id="pvFaixa"></div>
      <div class="cola-escorrendo"></div>
      <h2 id="pvTitulo">Noite do Lambe</h2>
      <p class="sub" id="pvSub">forró, xilogravura e feira de rua</p>
      <p class="info" id="pvInfo">SÁB 20 DEZ · 19H · Praça do Mercado</p>
      <p class="chamada" id="pvChamada">entrada gratuita</p>
    </article>

    <div class="velho b">Cinema<br>na praça<small>sex · 20h · traga a cadeira</small></div>

    <form class="prancheta" id="formCartaz">
      <h3>Prancheta de quem cola</h3>
      <label for="fTitulo">Título (o grito)</label>
      <input type="text" id="fTitulo" value="Noite do Lambe" maxlength="60">
      <label for="fSub">Subtítulo</label>
      <input type="text" id="fSub" value="forró, xilogravura e feira de rua" maxlength="80">
      <div class="dupla">
        <div><label for="fData">Data</label><input type="text" id="fData" value="SÁB 20 DEZ"></div>
        <div><label for="fHora">Hora</label><input type="text" id="fHora" value="19H"></div>
      </div>
      <label for="fLocal">Local</label>
      <input type="text" id="fLocal" value="Praça do Mercado">
      <label for="fChamada">Chamada</label>
      <input type="text" id="fChamada" value="entrada gratuita">
      <div class="dupla">
        <div><label for="fFormato">Formato</label>
          <select id="fFormato"><option>A3</option><option>A4</option></select></div>
        <div><label for="fDist">Ler de <span id="distValor">8</span> m</label>
          <input type="range" id="fDist" min="2" max="30" value="8"></div>
      </div>
      <div class="dupla">
        <div><label for="fFundo">Papel</label><input type="color" id="fFundo" value="#f4e9c8"></div>
        <div><label for="fTexto">Tinta</label><input type="color" id="fTexto" value="#1d1a16"></div>
        <div><label for="fDestaque">Destaque</label><input type="color" id="fDestaque" value="#c93b2a"></div>
      </div>
      <button class="colar" type="submit">Passar a brocha e colar</button>
    </form>

    <section class="recibo" id="recibo" aria-live="polite">
      <h3>Conferência do muro</h3>
      <p>Clique em colar: a brocha confere legibilidade, contraste e a grade do muro de 6 m × 2,2 m.</p>
    </section>
  </div>

  <div class="balde" id="balde" title="Mexer a cola">
    <div class="brocha"><div class="cabo"></div><div class="cerdas"></div></div>
    <div class="corpo"><div class="rotulo">Cola de<br>lambe</div></div>
    <p>balde de cola — clique para mexer</p>
  </div>

  <footer>Local e privado: o cartaz é calculado em 127.0.0.1:8330, nada sai da máquina. Cole só onde é permitido.</footer>
</div>

<script>
const $ = (id) => document.getElementById(id);
function previa() {
  $("pvTitulo").textContent = $("fTitulo").value || "Seu título";
  $("pvSub").textContent = $("fSub").value;
  $("pvInfo").textContent = [$("fData").value, $("fHora").value, $("fLocal").value].filter(Boolean).join(" · ");
  $("pvChamada").textContent = $("fChamada").value;
  const novo = $("cartazNovo");
  novo.style.background = $("fFundo").value;
  novo.style.color = $("fTexto").value;
  $("pvFaixa").style.background = $("fDestaque").value;
  $("pvInfo").style.background = $("fDestaque").value;
  $("pvInfo").style.color = $("fFundo").value;
  $("pvChamada").style.color = $("fDestaque").value;
  $("distValor").textContent = $("fDist").value;
}
document.querySelectorAll(".prancheta input, .prancheta select").forEach((el) => el.addEventListener("input", previa));
previa();

$("balde").addEventListener("click", () => {
  const b = $("balde"); b.classList.add("mexendo");
  setTimeout(() => b.classList.remove("mexendo"), 600);
});

$("formCartaz").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const novo = $("cartazNovo");
  novo.classList.remove("colando"); void novo.offsetWidth; novo.classList.add("colando");
  const corpo = {
    titulo: $("fTitulo").value, subtitulo: $("fSub").value, data: $("fData").value,
    hora: $("fHora").value, local: $("fLocal").value, chamada: $("fChamada").value,
    formato: $("fFormato").value, distanciaAlvoM: Number($("fDist").value),
    corFundo: $("fFundo").value, corTexto: $("fTexto").value, corDestaque: $("fDestaque").value,
  };
  const recibo = $("recibo");
  try {
    const resp = await fetch("/api/cartaz", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo) });
    const dados = await resp.json();
    if (!resp.ok) throw new Error(dados.erro || "não deu para colar");
    const linhas = dados.hierarquia.map((n) =>
      "<tr><td>" + n.nivel + "</td><td>" + n.tamanhoPt + "pt</td><td>lê a " + String(n.distanciaLeituraM).replace(".", ",") + " m</td></tr>").join("");
    const checagens = dados.checagens.map((c) => '<li class="' + c.nivel + '">[' + c.nivel + "] " + c.mensagem + "</li>").join("");
    recibo.innerHTML = "<h3>Conferência do muro</h3><ul>" + checagens + "</ul>" +
      "<table><tr><th>nível</th><th>corpo</th><th>leitura</th></tr>" + linhas + "</table>" +
      "<p>Grade no muro de 6 m × 2,2 m: <b>" + dados.grade.totalCartazes + " cartazes</b> (" +
      dados.grade.colunas + "×" + dados.grade.fileiras + "), " + String(dados.grade.areaPapelM2).replace(".", ",") +
      " m² de papel, ~" + String(dados.grade.colaLitros).replace(".", ",") + " L de cola, ~" +
      dados.grade.tempoColagemMin + " min de brocha.</p>";
  } catch (erro) {
    recibo.innerHTML = "<h3>Conferência do muro</h3><p class='erro'>" + erro.message + "</p>";
  }
});
</script>
</body>
</html>
`;
