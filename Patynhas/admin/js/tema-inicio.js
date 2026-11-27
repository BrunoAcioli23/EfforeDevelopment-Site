/* Aplica o tema antes de desenhar a página (sem piscar claro ao abrir de noite).
   Vale a escolha salva; sem escolha, segue o tema do aparelho.
   Fica num arquivo separado por causa da política de segurança do _headers. */
(function () {
  var t = null;
  try { t = localStorage.getItem("patynhas-painel-tema"); } catch (e) { /* ok */ }
  if (t !== "dia" && t !== "noite") t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "noite" : "dia";
  document.documentElement.dataset.tema = t;
})();
