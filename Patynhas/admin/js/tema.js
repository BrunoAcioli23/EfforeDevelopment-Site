/*
  Painel: modo dia (cachorrinho) e modo noite (gatinho).

  O tema já é aplicado no <head> do index.html, antes da página aparecer.
  Aqui ficam o botão e a troca. A escolha fica salva neste navegador;
  sem escolha, o painel segue o tema do aparelho (e acompanha se ele mudar).
*/
(function () {
  "use strict";

  var CHAVE = "patynhas-painel-tema";
  var raiz = document.documentElement;
  var sistema = window.matchMedia("(prefers-color-scheme: dark)");
  var semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  var COR_BARRA = { dia: "#FFF8F6", noite: "#12141F" };
  var botoes = Array.prototype.slice.call(document.querySelectorAll("[data-tema-botao]"));

  function salvo() {
    try { var t = localStorage.getItem(CHAVE); return t === "dia" || t === "noite" ? t : null; } catch (e) { return null; }
  }
  function atual() { return raiz.dataset.tema === "noite" ? "noite" : "dia"; }

  function atualizarBotoes() {
    var noite = atual() === "noite";
    var texto = noite ? "Modo noite ligado. Tocar para voltar ao modo dia" : "Modo dia ligado. Tocar para ligar o modo noite";
    botoes.forEach(function (b) {
      b.setAttribute("aria-label", texto);
      b.setAttribute("aria-pressed", String(noite));
      b.title = noite ? "Voltar para o dia (cachorrinho)" : "Ir para a noite (gatinho)";
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", COR_BARRA[atual()]);
  }

  var timer = null;
  function aplicar(tema, suave) {
    if (tema === atual()) return;
    if (suave && !semMovimento.matches) {
      raiz.classList.add("trocando-tema");
      clearTimeout(timer);
      timer = setTimeout(function () { raiz.classList.remove("trocando-tema"); }, 600);
    }
    raiz.dataset.tema = tema;
    atualizarBotoes();
  }

  botoes.forEach(function (b) {
    b.addEventListener("click", function () {
      var novo = atual() === "noite" ? "dia" : "noite";
      try { localStorage.setItem(CHAVE, novo); } catch (e) { /* sem armazenamento: vale só agora */ }
      aplicar(novo, true);
      b.classList.remove("is-pulando");
      void b.offsetWidth; // reinicia o pulinho
      b.classList.add("is-pulando");
    });
    b.addEventListener("animationend", function () { b.classList.remove("is-pulando"); });
  });

  // sem escolha salva, acompanha o aparelho (ex.: celular que escurece ao anoitecer)
  var aoMudarSistema = function (ev) { if (!salvo()) aplicar(ev.matches ? "noite" : "dia", true); };
  if (sistema.addEventListener) sistema.addEventListener("change", aoMudarSistema);
  else if (sistema.addListener) sistema.addListener(aoMudarSistema);

  // outra aba do painel trocou o tema
  window.addEventListener("storage", function (ev) {
    if (ev.key === CHAVE && (ev.newValue === "dia" || ev.newValue === "noite")) aplicar(ev.newValue, true);
  });

  atualizarBotoes();
})();
