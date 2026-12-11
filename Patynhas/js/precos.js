/*
  Tabela de preços.

  De onde vêm os preços:
    - sem banco (Supabase): de js/config.js > precos;
    - com o banco configurado: do painel (Painel > Serviços). Os textos
      (o que o banho inclui, o Clubinho, o que a tosa higiênica inclui)
      continuam vindo do config.js.

  - PatynhasPrecos: contas do agendamento pelo WhatsApp (que serviços valem
    para cada pet, o preço pelo porte e pela pelagem, o valor estimado).
  - Na página inicial, monta o cardápio de valores com abas
    (Banho, Tosa, Adicionais e Clubinho) dentro de [data-valores].
*/
(function () {
  "use strict";

  var C = window.PATYNHAS || {};
  var CONFIG = C.precos;
  var API = window.PatynhasAPI;
  var U = API && API.util;
  if (!CONFIG || !U) return;

  var PORTES = ["pequeno", "medio", "grande"];
  var NOME_PORTE = { pequeno: "Pequeno", medio: "Médio", grande: "Grande", gato: "Gato" };
  var PESO_PORTE = { pequeno: "até 10 kg", medio: "de 10 a 25 kg", grande: "acima de 25 kg" };
  var PELOS = ["curto", "medio", "longo"];
  var NOME_PELO = { curto: "Pelo curto", medio: "Pelo médio", longo: "Pelo longo", todos: "Todas as pelagens" };
  var DESC_BANHO = "Shampoo e condicionador para o tipo de pelo, secagem e escovação.";

  function chave(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  var reais = U.reais, textoPreco = U.textoPreco;
  function vale(item, especie) { return !item.para || item.para === especie; }

  /* Preço de um item da tabela num porte: { valor, aPartirDe } ou null (sob consulta).
     item.preco pode ser um número (com item.portes opcional) ou um valor por porte. */
  function precoItem(item, porte) {
    if (!item || item.preco == null) return null;
    var v = item.preco;
    if (typeof v === "object") v = v[porte];
    else if (item.portes && item.portes.indexOf(porte) < 0) v = null;
    return v == null ? null : { valor: Number(v), aPartirDe: !!item.aPartirDe };
  }
  /* Preço para a vitrine (sem pet escolhido): um só valor, ou "a partir de" o menor */
  function precoVitrine(item) {
    if (!item || item.preco == null) return null;
    if (typeof item.preco !== "object") return { valor: Number(item.preco), aPartirDe: !!item.aPartirDe };
    var vals = Object.keys(item.preco).map(function (k) { return item.preco[k]; })
      .filter(function (v) { return v != null; }).map(Number);
    if (!vals.length) return null;
    var min = Math.min.apply(null, vals);
    return { valor: min, aPartirDe: !!item.aPartirDe || vals.some(function (v) { return v !== min; }) };
  }
  /* Banho pela tabela do config: por porte e pelagem; sem pelagem, "a partir de" o menor */
  function precoBanho(T, porte, pelo) {
    var t = T.banho && T.banho[porte];
    if (!t) return null;
    if (pelo && t[pelo] != null) return { valor: t[pelo], aPartirDe: false };
    var lista = Object.keys(t).map(function (k) { return t[k]; }).filter(function (x) { return x != null; });
    if (!lista.length) return null;
    return { valor: Math.min.apply(null, lista), aPartirDe: lista.length > 1 };
  }

  /* ---------- agendamento pelo WhatsApp (tabela do config.js) ---------- */

  function servicos(especie, porte, pelo) {
    var T = CONFIG, lista = [];
    if (especie !== "gato") lista.push({ nome: "Banho", detalhe: DESC_BANHO, preco: precoBanho(T, porte, pelo), banho: true });
    (T.especiais || []).concat(T.tosas || []).forEach(function (s) {
      if (!vale(s, especie)) return;
      lista.push({ nome: s.nome, detalhe: s.detalhe || "", preco: precoItem(s, especie === "gato" ? "gato" : porte), clubinho: s.clubinho });
    });
    return lista;
  }
  function extras(especie, porte) {
    var T = CONFIG, p = especie === "gato" ? "gato" : porte;
    return (T.acrescimosTosa || []).concat(T.adicionais || []).filter(function (e) { return vale(e, especie); })
      .map(function (e) { return { nome: e.nome, detalhe: e.detalhe || "", preco: precoItem(e, p) }; });
  }
  function estimar(especie, porte, pelo, nomeServico, nomesExtras) {
    var s = servicos(especie, porte, pelo).filter(function (x) { return x.nome === nomeServico; })[0];
    if (!s || !s.preco) return null;
    var total = s.preco.valor, aPartir = s.preco.aPartirDe;
    extras(especie, porte).forEach(function (e) {
      if ((nomesExtras || []).indexOf(e.nome) < 0) return;
      if (!e.preco) { aPartir = true; return; }
      total += e.preco.valor;
      aPartir = aPartir || e.preco.aPartirDe;
    });
    return { valor: total, aPartirDe: aPartir };
  }

  window.PatynhasPrecos = {
    chave: chave, reais: reais, textoPreco: textoPreco,
    servicos: servicos, extras: extras, estimar: estimar,
    inclusos: CONFIG.inclusos || "",
  };

  /* =====================================================================
     Página inicial: cardápio de valores com abas
     ===================================================================== */

  var raiz = document.querySelector("[data-valores]");
  if (!raiz) return;

  /* Catálogo do banco -> mesmo formato da tabela do config.js */
  function tabelaDoBanco(cat) {
    var incluiPorNome = {};
    (CONFIG.acrescimosTosa || []).forEach(function (a) { if (a.inclui) incluiPorNome[chave(a.nome)] = a.inclui; });
    var T = { inclusos: CONFIG.inclusos, clubinho: CONFIG.clubinho, banho: null, especiais: [], tosas: [], acrescimosTosa: [], adicionais: [] };
    cat.servicos.forEach(function (s) {
      if (s.categoria === "banho" && !T.banho) {
        T.banho = {};
        PORTES.forEach(function (k) {
          var info = s.portes[k];
          if (!info) return;
          var pp = info.precos_pelo || {}, linha = {};
          PELOS.forEach(function (pl) { if (pp[pl] != null && pp[pl] !== "") linha[pl] = Number(pp[pl]); });
          if (!Object.keys(linha).length && info.preco != null) linha.todos = Number(info.preco);
          if (Object.keys(linha).length) T.banho[k] = linha;
        });
        return;
      }
      var porPorte = {};
      Object.keys(s.portes).forEach(function (k) { var p = U.precoServico(s, k, null); porPorte[k] = p ? p.valor : null; });
      var item = { nome: s.nome, detalhe: s.descricao || "", para: s.para, clubinho: s.clubinho, aPartirDe: s.a_partir_de, preco: porPorte };
      (s.categoria === "especial" ? T.especiais : T.tosas).push(item);
    });
    cat.extras.forEach(function (e) {
      var temPorPorte = e.precos_porte && Object.keys(e.precos_porte).length;
      var item = { nome: e.nome, detalhe: e.detalhe || "", para: e.para, aPartirDe: e.a_partir_de,
                   preco: temPorPorte ? e.precos_porte : e.preco, inclui: incluiPorNome[chave(e.nome)] };
      (e.grupo === "tosa" ? T.acrescimosTosa : T.adicionais).push(item);
    });
    return T;
  }

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function icone(id, classe) {
    var NS = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("aria-hidden", "true");
    if (classe) s.setAttribute("class", classe);
    var u = document.createElementNS(NS, "use");
    u.setAttribute("href", "#" + id);
    s.appendChild(u);
    return s;
  }

  /* Uma linha do cardápio: nome (e detalhe) à esquerda, etiqueta de preço à direita */
  function linha(nome, detalhe, preco, opcoes) {
    opcoes = opcoes || {};
    var li = el("li", "preco");
    var n = el("span", "preco__nome");
    n.appendChild(el("span", null, nome));
    if (detalhe) n.appendChild(el("small", null, detalhe));
    li.appendChild(n);
    var v = el("span", "preco__valor" + (preco ? "" : " preco__valor--consulta"));
    if (preco && preco.aPartirDe) v.appendChild(el("small", null, "a partir de"));
    v.appendChild(document.createTextNode(preco ? (opcoes.mais ? "+ " : "") + reais(preco.valor) : "sob consulta"));
    if (opcoes.clubinho != null) v.appendChild(el("small", "preco__clube", "Clubinho " + reais(opcoes.clubinho)));
    li.appendChild(v);
    return li;
  }
  function lista(itens) { var ul = el("ul", "precos"); itens.forEach(function (i) { ul.appendChild(i); }); return ul; }
  function subtitulo(texto, dica) {
    var d = el("div", "valores__sub");
    d.appendChild(el("h3", null, texto));
    if (dica) d.appendChild(el("p", null, dica));
    return d;
  }
  function nota(texto) {
    var p = el("p", "valores__nota");
    p.appendChild(icone("i-heart"));
    p.appendChild(el("span", null, texto));
    return p;
  }
  /* Junta portes com o mesmo preço: "Porte médio e grande" */
  function linhasPorPorte(precoPorPorte, prefixo) {
    var grupos = [];
    PORTES.forEach(function (porte) {
      var v = precoPorPorte[porte];
      if (v == null) return;
      v = Number(v);
      var g = grupos.filter(function (x) { return x.valor === v; })[0];
      if (g) g.portes.push(porte); else grupos.push({ valor: v, portes: [porte] });
    });
    return grupos.map(function (g) {
      var nomes = g.portes.map(function (p) { return NOME_PORTE[p].toLowerCase(); });
      var rot = "porte " + (nomes.length > 1 ? nomes.slice(0, -1).join(", ") + " e " + nomes[nomes.length - 1] : nomes[0]);
      return linha(prefixo ? prefixo + " · " + rot : rot.charAt(0).toUpperCase() + rot.slice(1), null, { valor: g.valor }, { mais: true });
    });
  }

  function painelBanho(T) {
    var f = document.createDocumentFragment();
    if (T.banho) {
      // tabela única: portes nas colunas, pelagens nas linhas (cabe inteira no celular)
      var portes = PORTES.filter(function (p) { return T.banho[p]; });
      var pelos = PELOS.concat(["todos"]).filter(function (pl) { return portes.some(function (p) { return T.banho[p][pl] != null; }); });
      var tabela = el("table", "tabela-banho");
      tabela.appendChild(el("caption", "sr", "Banho: valores por porte e pelagem"));
      var cab = el("tr");
      var canto = el("th", null, "Pelo"); canto.scope = "col"; cab.appendChild(canto);
      portes.forEach(function (p) {
        var th = el("th", null, NOME_PORTE[p]); th.scope = "col";
        th.appendChild(el("small", null, PESO_PORTE[p]));
        cab.appendChild(th);
      });
      var thead = el("thead"); thead.appendChild(cab); tabela.appendChild(thead);
      var tbody = el("tbody");
      pelos.forEach(function (pl) {
        var tr = el("tr");
        var th = el("th", null, pl === "todos" ? "Todos" : NOME_PELO[pl].replace("Pelo ", "").replace(/^./, function (c) { return c.toUpperCase(); }));
        th.scope = "row";
        tr.appendChild(th);
        portes.forEach(function (p) {
          var v = T.banho[p][pl];
          var td = el("td");
          if (v == null) td.textContent = "—";
          else { td.appendChild(el("small", null, "R$")); td.appendChild(document.createTextNode(reais(v).replace(/^R\$\s*/, ""))); }
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      tabela.appendChild(tbody);
      f.appendChild(tabela);
    }
    if (T.especiais && T.especiais.length) {
      f.appendChild(subtitulo("Banhos especiais"));
      f.appendChild(lista(T.especiais.map(function (s) { return linha(s.nome, s.detalhe, precoVitrine(s), { clubinho: s.clubinho }); })));
    }
    if (T.inclusos) f.appendChild(nota(T.inclusos));
    return f;
  }

  function painelTosa(T) {
    var f = document.createDocumentFragment();
    if (T.tosas && T.tosas.length) {
      f.appendChild(lista(T.tosas.map(function (s) { return linha(s.nome, s.detalhe, precoVitrine(s), { clubinho: s.clubinho }); })));
    }
    var ac = T.acrescimosTosa || [];
    if (ac.length) {
      var principal = ac.filter(function (a) { return a.inclui && a.inclui.length; })[0] || ac[0];
      f.appendChild(subtitulo(principal.nome, "Acréscimo ao valor do banho."));
      if (principal.inclui && principal.inclui.length) {
        var ul = el("ul", "valores__inclui");
        principal.inclui.forEach(function (t) { var li = el("li"); li.appendChild(icone("i-pegada")); li.appendChild(el("span", null, t)); ul.appendChild(li); });
        f.appendChild(ul);
      }
      var linhas = [];
      [principal].concat(ac.filter(function (a) { return a !== principal; })).forEach(function (a) {
        if (a.preco != null && typeof a.preco === "object") {
          linhas = linhas.concat(linhasPorPorte(a.preco, a === principal ? null : a.nome));
        } else {
          linhas.push(linha(a === principal ? "Qualquer porte" : a.nome, a === principal ? null : a.detalhe, precoVitrine(a), { mais: true }));
        }
      });
      f.appendChild(lista(linhas));
    }
    return f;
  }

  function painelAdicionais(T) {
    var f = document.createDocumentFragment();
    f.appendChild(el("p", "valores__intro", "Acréscimos ao valor do banho."));
    f.appendChild(lista((T.adicionais || []).map(function (a) { return linha(a.nome, a.detalhe, precoVitrine(a), { mais: true }); })));
    return f;
  }

  /* ---------- Clubinho: seção própria na página inicial ---------- */

  /* Quanto o pacote do plano sairia avulso, pelos menores preços da tabela */
  function avulso(T, cmp) {
    if (!cmp || !T.banho) return null;
    var banhos = [];
    Object.keys(T.banho).forEach(function (p) { Object.keys(T.banho[p]).forEach(function (k) { if (T.banho[p][k] != null) banhos.push(Number(T.banho[p][k])); }); });
    if (!banhos.length) return null;
    var porNome = {};
    (T.acrescimosTosa || []).concat(T.adicionais || []).forEach(function (a) { var v = precoVitrine(a); if (v) porNome[chave(a.nome)] = v.valor; });
    var total = (cmp.banhos || 0) * Math.min.apply(null, banhos);
    var faltou = false;
    (cmp.adicionais || []).forEach(function (n) { var v = porNome[chave(n)]; if (v == null) faltou = true; else total += v; });
    if (cmp.umDe && cmp.umDe.length) {
      var opcoes = cmp.umDe.map(function (n) { return porNome[chave(n)]; }).filter(function (v) { return v != null; });
      if (!opcoes.length) faltou = true; else total += Math.min.apply(null, opcoes);
    }
    return faltou ? null : total;
  }

  function linkClubinho() {
    var numero = String(C.whatsapp || "").replace(/\D/g, "");
    return numero.length >= 12
      ? "https://wa.me/" + numero + "?text=" + encodeURIComponent("Olá, Patynhas Pet Mel! Quero entrar no Clubinho. Pode me explicar os planos?")
      : "#contato";
  }

  function desenharClubinho(T) {
    var alvo = document.querySelector("[data-clubinho]");
    if (!alvo) return;
    var cl = T.clubinho;
    var secao = alvo.closest("section");
    if (!cl || !cl.planos || !cl.planos.length) { if (secao) secao.hidden = true; return; }
    alvo.textContent = "";

    // faixa da promoção (ex.: inauguração); some no dia seguinte a promocaoAte
    var hoje = new Date();
    var hojeTexto = hoje.getFullYear() + "-" + String(hoje.getMonth() + 1).padStart(2, "0") + "-" + String(hoje.getDate()).padStart(2, "0");
    if (cl.promocao && (!cl.promocaoAte || hojeTexto <= cl.promocaoAte)) {
      var promo = el("p", "clube-promo");
      promo.appendChild(icone("i-heart"));
      promo.appendChild(el("span", null, cl.promocao));
      alvo.appendChild(promo);
    }

    // os planos
    var grade = el("div", "clube-planos");
    cl.planos.forEach(function (p) {
      var c = el("article", "clube-plano" + (p.destaque ? " clube-plano--destaque" : ""));
      if (p.destaque) c.appendChild(el("span", "clube-plano__selo", p.destaque));
      c.appendChild(el("h3", null, p.nome));
      if (p.resumo) c.appendChild(el("p", "clube-plano__resumo", p.resumo));
      var ul = el("ul", "clube-plano__inclui");
      (p.inclui || []).forEach(function (t) { var li = el("li"); li.appendChild(icone("i-check")); li.appendChild(el("span", null, t)); ul.appendChild(li); });
      c.appendChild(ul);
      var preco = el("div", "clube-plano__preco");
      if (p.aPartirDe) preco.appendChild(el("small", null, "a partir de"));
      var valor = el("p", "clube-plano__valor");
      valor.appendChild(el("strong", null, reais(p.preco)));
      valor.appendChild(el("span", null, "por mês"));
      preco.appendChild(valor);
      if (p.porPorte) {
        var portes = el("dl", "clube-plano__portes");
        PORTES.forEach(function (k) {
          if (p.porPorte[k] == null) return;
          var d = el("div");
          d.appendChild(el("dt", null, NOME_PORTE[k]));
          d.appendChild(el("dd", null, reais(p.porPorte[k])));
          portes.appendChild(d);
        });
        preco.appendChild(portes);
      }
      var av = avulso(T, p.comparar);
      if (av != null && av > p.preco) {
        var a = el("p", "clube-plano__avulso");
        a.appendChild(document.createTextNode("No avulso, a partir de "));
        a.appendChild(el("s", null, reais(av)));
        preco.appendChild(a);
      }
      c.appendChild(preco);
      grade.appendChild(c);
    });
    alvo.appendChild(grade);
    if (cl.nota) alvo.appendChild(el("p", "clube-nota", cl.nota));

    // as vantagens
    var vant = el("ul", "clube-vantagens");
    function vantagem(ic, titulo, texto) {
      var li = el("li");
      var i = el("span", "clube-vantagens__icone"); i.appendChild(icone(ic)); li.appendChild(i);
      var t = el("div"); t.appendChild(el("strong", null, titulo)); t.appendChild(el("span", null, texto)); li.appendChild(t);
      vant.appendChild(li);
    }
    vantagem("i-agenda", "Dia e horário fixos", "O horário do seu pet fica reservado. Nada de correr atrás de vaga.");
    var tosasClube = (T.tosas || []).filter(function (t) { return t.clubinho != null; });
    if (tosasClube.length) {
      var minClube = Math.min.apply(null, tosasClube.map(function (t) { return Number(t.clubinho); }));
      var avulsos = tosasClube.map(function (t) { var v = precoVitrine(t); return v ? v.valor : null; }).filter(function (v) { return v != null; });
      var nomes = tosasClube.map(function (t) { return t.nome.toLowerCase(); });
      var texto = nomes.join(" ou ").replace(/^./, function (c) { return c.toUpperCase(); }) + " com preço de Clubinho.";
      if (avulsos.length) texto += " No avulso, a partir de " + reais(Math.min.apply(null, avulsos)) + ".";
      vantagem("i-tosa", "Tosa por " + reais(minClube), texto);
    }
    if (T.inclusos) vantagem("i-heart", "Cuidado completo em todo banho", T.inclusos);
    alvo.appendChild(vant);

    // chamada e regras
    var acoes = el("div", "clube-acoes");
    var bt = el("a", "btn btn--claro");
    bt.href = linkClubinho();
    if (bt.href.indexOf("wa.me") > -1) { bt.target = "_blank"; bt.rel = "noopener"; }
    bt.appendChild(icone("i-whats"));
    bt.appendChild(document.createTextNode("Quero entrar no Clubinho"));
    acoes.appendChild(bt);
    if (cl.regras && cl.regras.length) {
      var d = el("details", "clube-regras");
      d.appendChild(el("summary", null, "Ver as regras do Clubinho"));
      var ol = el("ol");
      cl.regras.forEach(function (r) { ol.appendChild(el("li", null, r)); });
      d.appendChild(ol);
      acoes.appendChild(d);
    }
    alvo.appendChild(acoes);
  }

  /* Atalho para o Clubinho no fim da tabela de preços */
  function atalhoClubinho(T) {
    var cl = T.clubinho;
    if (!cl || !cl.planos || !cl.planos.length || !document.getElementById("clubinho")) return null;
    var tosasClube = (T.tosas || []).filter(function (t) { return t.clubinho != null; });
    var a = el("a", "valores__clube");
    a.href = "#clubinho";
    var t = el("span", "valores__clube-texto");
    t.appendChild(el("strong", null, "Economize com o Clubinho"));
    t.appendChild(el("span", null, "Banho com dia fixo" + (tosasClube.length ? " e tosa por " + reais(Math.min.apply(null, tosasClube.map(function (x) { return Number(x.clubinho); }))) : "") +
      ". Planos a partir de " + reais(Math.min.apply(null, cl.planos.map(function (p) { return p.preco; }))) + " por mês."));
    a.appendChild(t);
    a.appendChild(el("span", "valores__clube-ver", "Ver planos"));
    return a;
  }

  function desenhar(T) {
    var ABAS = [
      { id: "banho", nome: "Banho", montar: painelBanho, tem: !!T.banho || !!(T.especiais && T.especiais.length) },
      { id: "tosa", nome: "Tosa", montar: painelTosa, tem: !!((T.tosas && T.tosas.length) || (T.acrescimosTosa && T.acrescimosTosa.length)) },
      { id: "adicionais", nome: "Adicionais", montar: painelAdicionais, tem: !!(T.adicionais && T.adicionais.length) },
    ].filter(function (a) { return a.tem; });

    var barra = el("div", "valores__abas");
    barra.setAttribute("role", "tablist");
    barra.setAttribute("aria-label", "Tabela de valores");
    var botoes = [], paineis = [];
    ABAS.forEach(function (aba, i) {
      var b = el("button", "valores__aba", aba.nome);
      b.type = "button";
      b.id = "aba-" + aba.id;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "painel-" + aba.id);
      var p = el("div", "valores__painel");
      p.id = "painel-" + aba.id;
      p.setAttribute("role", "tabpanel");
      p.setAttribute("aria-labelledby", b.id);
      p.tabIndex = 0;
      p.appendChild(aba.montar(T));
      b.addEventListener("click", function () { escolher(i, true); });
      barra.appendChild(b);
      botoes.push(b); paineis.push(p);
    });

    function escolher(i, foco) {
      botoes.forEach(function (b, k) {
        var ativo = k === i;
        b.setAttribute("aria-selected", String(ativo));
        b.tabIndex = ativo ? 0 : -1;
        paineis[k].hidden = !ativo;
      });
      if (foco) botoes[i].focus();
    }
    // setas do teclado entre as abas (padrão de abas acessíveis)
    barra.addEventListener("keydown", function (ev) {
      var i = botoes.indexOf(document.activeElement);
      if (i < 0) return;
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: botoes.length - 1 }[ev.key];
      if (n == null) return;
      ev.preventDefault();
      escolher((n + botoes.length) % botoes.length, true);
    });

    raiz.textContent = "";
    raiz.appendChild(barra);
    paineis.forEach(function (p) { raiz.appendChild(p); });
    var atalho = atalhoClubinho(T);
    if (atalho) raiz.appendChild(atalho);
    desenharClubinho(T);
    // link direto para uma aba: index.html#clubinho
    var inicial = ABAS.map(function (a) { return a.id; }).indexOf(location.hash.slice(1));
    escolher(inicial < 0 ? 0 : inicial, false);
    if (inicial >= 0) setTimeout(function () { raiz.scrollIntoView(); }, 0);
  }

  if (API.configurado()) {
    // com o banco: os preços do painel; se o banco não responder, a tabela do config.js
    raiz.textContent = "";
    raiz.appendChild(el("p", "valores__intro", "Carregando os valores…"));
    API.criar({}).then(function (api) { return api.servicosPublicos(); })
      .then(function (cat) { desenhar(tabelaDoBanco(cat)); })
      .catch(function (e) { console.error(e); desenhar(CONFIG); });
  } else {
    desenhar(CONFIG);
  }
})();
