/* Avisa o CSS que o JavaScript está ligado (antes da página aparecer).
   Fica num arquivo separado, e não dentro do HTML, por causa da política
   de segurança do _headers, que bloqueia scripts escritos no meio do HTML. */
document.documentElement.classList.add("js");
