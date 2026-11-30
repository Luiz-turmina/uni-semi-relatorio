/* app.js — monta a apresentação a partir de data.js (gerado das exportações do Ficha Única). */
(function () {
  "use strict";
  var D = window.DADOS, REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nf(v, d) { return v.toLocaleString("pt-BR", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function pc(a, b) { return Math.round(a / b * 100); }
  function find(arr, nome) { return (arr.filter(function (x) { return x.n === nome; })[0] || { v: 0 }).v; }

  var T = D.total, dias = D.porDia, maxDia = dias.reduce(function (a, d) { return d.n > a.n ? d : a; }, dias[0]);
  var comVeic = T - D.semVeiculo, marcas = D.marcas, topMarca = marcas[0], topMod = D.modelos[0];
  function limpa(n) { return n.replace(/ 4P| 2P/g, "").replace(/ Flex/g, "").trim(); }
  var B = {
    periodo: D.meta.periodo, total: T, sem: D.tempo.semAtend, mediaDia: nf(T / dias.length),
    fds: D.fimDeSemana, fdsPct: pc(D.fimDeSemana, T) + "%", picoDia: maxDia.d + " (" + maxDia.dow + ")", picoN: maxDia.n,
    fora: D.foraHorario, foraPct: pc(D.foraHorario, T) + "%", whats: D.whats, whatsPct: pc(D.whats, T) + "%",
    topMarca: topMarca.n, topMarcaPct: pc(topMarca.v, comVeic) + "%", topModelo: limpa(topMod.n), topModeloPct: pc(topMod.v, comVeic) + "%",
    semVeiculo: D.semVeiculo, semVeiculoPct: pc(D.semVeiculo, T) + "%",
    stAtend: find(D.status, "Em Atendimento"), stQual: find(D.status, "Qualificação"), stStand: find(D.status, "Stand By"),
    mediana: nf(D.tempo.mediana) + " h", comAtend: D.tempo.comAtend, ate24Pct: pc(D.tempo.ate24, D.tempo.comAtend) + "%", ate1: D.tempo.ate1,
    pendente: D.registro.pendente, realizado: D.registro.realizado, vouLigar: D.registro.vouLigar, dataFutura: D.registro.dataFutura,
    fimData: D.meta.fim
  };
  $$("[data-b]").forEach(function (el) { var k = el.getAttribute("data-b"); if (B[k] != null) el.textContent = B[k]; });
  var CNT = { total: T, semPct: pc(D.tempo.semAtend, T), foraPct: pc(D.foraHorario, T), whatsPct: pc(D.whats, T) };

  /* ---- gráficos ---- */
  var maxN = maxDia.n;
  $("#ch-dia").innerHTML = '<h4 class="ct">Leads criados por dia</h4><div class="cols">' + dias.map(function (d) {
    var cls = d.dow === "sáb" || d.dow === "dom" ? " we" : d === maxDia ? " pk" : "";
    return '<div class="col' + cls + '" style="--h:' + (d.n / maxN * 100).toFixed(1) + '%"><span class="bv">' + d.n + '</span><div class="bar"></div><div class="dl">' + d.d + "<small>" + d.dow + "</small></div></div>";
  }).join("") + '</div><div class="legend"><span><i style="background:#ff2832"></i>Dia útil</span><span><i style="background:#6a7f95"></i>Fim de semana</span><span><i style="background:#f2c700"></i>Pico</span></div>';

  var mx = D.midia[0].v;
  $("#ch-midia").innerHTML = '<h4 class="ct">Leads por origem (mídia)</h4>' + D.midia.map(function (m) {
    return '<div class="hb m"><span class="n" title="' + esc(m.n) + '">' + esc(m.n) + '</span><div class="t"><i class="a" style="--w:' + ((m.v - m.sem) / mx * 100).toFixed(1) + '%"></i><i class="s" style="--w:' + (m.sem / mx * 100).toFixed(1) + '%"></i></div><b>' + m.v + "</b></div>";
  }).join("") + '<div class="legend"><span><i style="background:#ff2832"></i>Com atendimento registrado</span><span><i style="background:#ffb3b7"></i>Sem atendimento</span></div>';

  function bars(el, arr, base) {
    var m = arr[0].v;
    $(el).innerHTML = arr.map(function (x) { return '<div class="hb"><span class="n" title="' + esc(x.n) + '">' + esc(limpa(x.n)) + '</span><div class="t"><i class="a" style="--w:' + (x.v / m * 100).toFixed(1) + '%"></i></div><b>' + x.v + "</b></div>"; }).join("");
  }
  bars("#ch-marca", marcas); bars("#ch-modelo", D.modelos);

  var C = 2 * Math.PI * 52;
  function donut() { $("#donut").style.strokeDasharray = (C * D.foraHorario / T).toFixed(1) + " " + C.toFixed(1); }
  if (REDUCE) donut();

  var cor = ["#19E65B", "#7BEF3A", "#C8E83A", "#FFD53A", "#FF9A3A", "#FF3B3B"], faixas = D.tempo.faixas, seg = [];
  faixas.forEach(function (f, i) { seg.push({ l: f.l, v: f.v, c: cor[i] }); });
  seg.push({ l: "sem registro", v: D.tempo.semAtend, c: "#5b6b7d" });
  $("#ch-tempo").innerHTML = seg.map(function (s) { return '<div style="--w:' + (s.v / T * 100).toFixed(2) + '%;background:' + s.c + '" title="' + esc(s.l) + ": " + s.v + '"><b>' + s.v + "</b>" + (s.v / T > 0.1 ? "<small>" + esc(s.l) + "</small>" : "") + "</div>"; }).join("");
  $("#ch-tempo").insertAdjacentHTML("afterend", '<div class="stk-l">' + seg.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.l) + " (" + s.v + ")</span>"; }).join("") + "</div>");

  $("#cart").innerHTML = D.carteiras.map(function (c) {
    var nome = c.loja.split(" - ")[0] + " · " + c.loja.split(" - ")[1].replace("Sn ", "");
    return '<div class="cart-r"><span>' + esc(nome) + '</span><span><b>' + (c.mediana != null ? nf(c.mediana, c.mediana % 1 ? 1 : 0) + " h" : "–") + "</b> · " + c.sem + " de " + c.leads + " sem registro</span></div>";
  }).join("");

  var ROT = { "R$ Valor": "Valor do veículo (R$)", "Data de Fechamento": "Data de fechamento", "FV": "FV", "Motivo Resultado": "Motivo do resultado", "Motivo Resultado Insucesso": "Motivo de insucesso", "Justificativa envio para resgate": "Justificativa de envio para resgate", "Justificativa envio para Insucesso": "Justificativa de envio para insucesso" };
  $("#vazios").innerHTML = Object.keys(D.registro.vazios).map(function (k) { return "<li><span>" + esc(ROT[k] || k) + "</span><b>" + D.registro.vazios[k] + " de " + T + "</b></li>"; }).join("");

  /* ---- navegação ---- */
  var slides = $$(".sl"), dots = $("#dots"), cur = 0, counted = false;
  $$("[data-count]").forEach(function (el) { el.textContent = nf(+CNT[el.getAttribute("data-count")] || 0); });  /* valor final já no HTML (PDF/impressão); a animação só roda ao entrar no slide */
  dots.innerHTML = slides.map(function (s, i) { return '<button type="button" aria-label="Slide ' + (i + 1) + ": " + esc(s.getAttribute("data-t") || "") + '" data-i="' + i + '"></button>'; }).join("");
  $("#top-n").textContent = "1 / " + slides.length;
  function go(i) { i = Math.max(0, Math.min(slides.length - 1, i)); slides[i].scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "start" }); }
  dots.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) go(+b.getAttribute("data-i")); });
  function count(el) {
    var to = +CNT[el.getAttribute("data-count")] || 0;
    if (REDUCE || /[?&]print=1/.test(location.search)) { el.textContent = nf(to); return; }
    var t0 = performance.now(); (function st(t) { var k = Math.min(1, (t - t0) / 1200); el.textContent = nf(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); })(t0);
  }
  function activate(s) {
    if (s.classList.contains("go")) return; s.classList.add("go");
    $$("[data-count]", s).forEach(count);
    if (s.contains($("#donut"))) donut();
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { activate(e.target); cur = slides.indexOf(e.target); setCur(); } }); }, { threshold: 0.35 });
    slides.forEach(function (s) { io.observe(s); });
  }
  function setCur() {
    $$("button", dots).forEach(function (b, i) { b.classList.toggle("on", i === cur); });
    $("#top-n").textContent = (cur + 1) + " / " + slides.length;
    $("#prog").style.width = ((cur + 1) / slides.length * 100) + "%";
  }
  slides.forEach(function (s, i) { if (i === 0) activate(s); });
  /* modo impressão/PDF (?print=1): tudo no estado final, sem animação */
  if (/[?&]print=1/.test(location.search)) { slides.forEach(function (s) { s.classList.add("go"); }); donut(); document.documentElement.classList.remove("rv-on"); }
  setCur();
  if (!REDUCE) document.documentElement.classList.add("rv-on");
  /* garantia: o que já estiver visível aparece mesmo se o observador não disparar */
  setTimeout(function () { slides.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top < innerHeight * 0.7 && r.bottom > innerHeight * 0.3) activate(s); }); }, 2500);

  addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)) { e.preventDefault(); go(cur + 1); }
    else if (e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey)) { e.preventDefault(); go(cur - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(slides.length - 1); }
    else if (e.key === "f" || e.key === "F") { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
  });
  var hint = $("#hint-k"); setTimeout(function () { hint.classList.add("off"); }, 7000);
  addEventListener("scroll", function () { hint.classList.add("off"); }, { once: true, passive: true });
  /* antes de imprimir/salvar em PDF, mostra tudo no estado final */
  addEventListener("beforeprint", function () { slides.forEach(activate); donut(); });
})();
