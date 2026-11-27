/* Painel > Serviços: duração e preço por porte (e por pelagem), e os adicionais. */
(function () {
  "use strict";
  var P = window.Painel, h = P.h;
  var U = window.PatynhasAPI.util;
  var raiz, catalogo = { servicos: [], extras: [] };
  var PORTES = ["pequeno", "medio", "grande", "gato"];
  var PELOS = [["curto", "Curto"], ["medio", "Médio"], ["longo", "Longo"]];
  var TIPOS = [["banho", "Banho"], ["especial", "Banho especial"], ["tosa", "Tosa"]];
  var NOME_TIPO = { banho: "Banho", especial: "Banho especial", tosa: "Tosa" };
  var PARA = [["", "Cachorro e gato"], ["cachorro", "Só cachorro"], ["gato", "Só gato"]];
  var GRUPOS = [["adicional", "Adicional ao banho"], ["tosa", "Acréscimo de tosa"]];

  function selecao(opcoes, atual, rotulo) {
    return h("select", { "aria-label": rotulo }, opcoes.map(function (o) {
      return h("option", { value: o[0], text: o[1], selected: (atual || "") === o[0] });
    }));
  }
  function campoPreco(v, rotulo) {
    return h("input", { type: "text", inputMode: "decimal", value: v == null ? "" : P.formatarNumeroBR(v), placeholder: "0,00", "aria-label": rotulo });
  }
  /* "R$ 75", "R$ 75 a R$ 100" ou "sob consulta" */
  function faixa(valores) {
    valores = valores.filter(function (v) { return v != null && v !== ""; }).map(Number);
    if (!valores.length) return "sob consulta";
    var min = Math.min.apply(null, valores), max = Math.max.apply(null, valores);
    return min === max ? U.reais(min) : U.reais(min) + " a " + U.reais(max);
  }
  function precoDoPorte(info) {
    var pp = info.precos_pelo || {};
    var porPelo = PELOS.map(function (x) { return pp[x[0]]; }).filter(function (v) { return v != null; });
    return porPelo.length ? faixa(porPelo) : faixa([info.preco]);
  }

  function cartaoServico(s) {
    var selos = [h("span", { class: "selo selo--neutro", text: NOME_TIPO[s.categoria] || "Tosa" })];
    if (s.para) selos.push(h("span", { class: "selo selo--neutro", text: s.para === "gato" ? "Só gato" : "Só cachorro" }));
    if (s.clubinho != null) selos.push(h("span", { class: "selo selo--neutro", text: "Clubinho " + U.reais(s.clubinho) }));
    if (!s.ativo) selos.push(h("span", { class: "selo selo--cancelado", text: "Fora do site" }));
    return h("article", { class: "cartao servico-c" },
      h("div", { class: "servico-c__topo" },
        h("div", null, h("h3", { text: s.nome }), s.descricao ? h("p", { text: s.descricao }) : null),
        h("button", { class: "bt bt--linha bt--pequeno", type: "button", text: "Editar", on: { click: function () { editarServico(s); } } })),
      h("div", { class: "servico-c__selos" }, selos),
      h("div", { class: "portes-mini" }, PORTES.map(function (k) {
        var p = s.portes[k];
        return h("div", null, h("strong", { text: P.PORTES[k] }),
          p ? [P.duracao(p.minutos), h("br"), precoDoPorte(p)] : h("span", { class: "nao", text: "não faz" }));
      })));
  }

  function editarServico(s) {
    var novo = !s;
    s = s || { nome: "", descricao: "", ativo: true, ordem: catalogo.servicos.length + 1, categoria: "tosa", para: null,
               clubinho: null, a_partir_de: false, portes: { pequeno: { minutos: 60, preco: null } } };
    var nome = h("input", { type: "text", maxLength: 80, value: s.nome });
    var desc = h("textarea", { rows: 2, maxLength: 300, value: s.descricao || "" });
    var tipo = selecao(TIPOS, s.categoria, "Tipo");
    var para = selecao(PARA, s.para, "Para quem");
    var clubinho = campoPreco(s.clubinho, "Preço no Clubinho");
    var ativo = P.chave("s-ativo", "Aparece no site para agendar", s.ativo !== false);
    var aPartir = P.chave("s-apartir", "Mostrar “a partir de” no preço", !!s.a_partir_de);

    var linhas = PORTES.map(function (k) {
      var p = s.portes[k];
      var pp = (p && p.precos_pelo) || {};
      var oferece = P.chave("s-" + k, P.PORTES[k], !!p);
      var min = h("input", { type: "number", min: 10, max: 600, step: 5, value: p ? p.minutos : 60, "aria-label": "Duração em minutos, " + P.PORTES[k] });
      var preco = campoPreco(p ? p.preco : null, "Preço, " + P.PORTES[k]);
      var pelos = PELOS.map(function (x) { return { k: x[0], input: campoPreco(pp[x[0]], "Preço pelo " + x[1].toLowerCase() + ", " + P.PORTES[k]), rot: x[1] }; });
      var temPelo = pelos.some(function (x) { return x.input.value; });
      var caixaPelos = k === "gato" ? null : h("div", { class: "porte-edit__pelos", hidden: !(temPelo || s.categoria === "banho") },
        h("span", { class: "dica", text: "Por pelagem" }),
        pelos.map(function (x) { return P.campo(x.rot, x.input); }));
      var linha = h("div", { class: "porte-edit" + (p ? "" : " porte-edit--off") },
        oferece, P.campo("Minutos", min), P.campo("Preço (R$)", preco), caixaPelos);
      oferece.querySelector("input").addEventListener("change", function () { linha.classList.toggle("porte-edit--off", !this.checked); });
      return { k: k, oferece: oferece.querySelector("input"), min: min, preco: preco, pelos: pelos, caixaPelos: caixaPelos, el: linha };
    });
    // no tipo "Banho" os preços por pelagem aparecem sempre
    tipo.addEventListener("change", function () {
      linhas.forEach(function (l) {
        if (!l.caixaPelos) return;
        var temPelo = l.pelos.some(function (x) { return x.input.value; });
        l.caixaPelos.hidden = !(tipo.value === "banho" || temPelo);
      });
    });
    var erro = h("p", { class: "erro-form", role: "alert", hidden: true });

    var j = P.janela({
      titulo: novo ? "Novo serviço" : s.nome,
      corpo: [
        P.campo("Nome", nome),
        P.campo("Descrição (aparece no site)", desc),
        h("div", { class: "grade-campos grade-campos--3" },
          P.campo("Tipo", tipo, "“Banho” vira a tabela por porte e pelagem do site"), P.campo("Para", para), P.campo("Preço no Clubinho (R$)", clubinho, "Opcional")),
        ativo,
        aPartir,
        h("div", { class: "secao-janela" },
          h("h3", { text: "Por porte" }),
          h("p", { class: "dica", text: "Desligue os portes que você não atende neste serviço. A duração define quantos horários cabem no dia. Sem preço, o site mostra “sob consulta”. Com preço por pelagem, vale o da pelagem do pet; se ela não for informada, o site mostra “a partir de” o menor." }),
          h("div", { class: "portes-edit" }, linhas.map(function (l) { return l.el; }))),
        erro,
      ],
      rodape: [
        h("button", { class: "bt bt--linha", type: "button", text: "Cancelar", on: { click: function () { j.fechar(); } } }),
        h("button", { class: "bt", type: "button", text: novo ? "Criar serviço" : "Salvar serviço", on: { click: function () {
          var portes = {}, problema = null;
          linhas.forEach(function (l) {
            if (!l.oferece.checked) return;
            var m = parseInt(l.min.value, 10);
            if (!(m >= 10 && m <= 600)) problema = "A duração precisa ficar entre 10 e 600 minutos.";
            var pp = {};
            l.pelos.forEach(function (x) { var v = P.numeroBR(x.input.value); if (v != null) pp[x.k] = v; });
            portes[l.k] = { minutos: m, preco: P.numeroBR(l.preco.value), precos_pelo: Object.keys(pp).length ? pp : null };
          });
          if (!nome.value.trim()) problema = "Escreva o nome do serviço.";
          if (!Object.keys(portes).length) problema = "Ligue pelo menos um porte.";
          if (problema) { erro.textContent = problema; erro.hidden = false; return; }
          P.api.salvarServico({
            id: s.id, nome: nome.value.trim(), descricao: desc.value.trim(), ordem: s.ordem,
            ativo: ativo.querySelector("input").checked, portes: portes,
            categoria: tipo.value, para: para.value || null, clubinho: P.numeroBR(clubinho.value),
            a_partir_de: aPartir.querySelector("input").checked,
          }).then(function () { j.fechar(); P.aviso("Serviço salvo"); carregar(); })
            .catch(P.falhou);
        } } }),
      ],
    });
  }

  function editarExtra(e) {
    var novo = !e;
    e = e || { nome: "", detalhe: "", minutos: 10, preco: null, precos_porte: null, para: null, grupo: "adicional",
               a_partir_de: false, ativo: true, ordem: catalogo.extras.length + 1 };
    var pp = e.precos_porte || {};
    var nome = h("input", { type: "text", maxLength: 60, value: e.nome });
    var detalhe = h("input", { type: "text", maxLength: 200, value: e.detalhe || "" });
    var grupo = selecao(GRUPOS, e.grupo, "Grupo");
    var para = selecao(PARA, e.para, "Para quem");
    var min = h("input", { type: "number", min: 0, max: 240, step: 5, value: e.minutos });
    var preco = campoPreco(e.preco, "Preço");
    var porPorte = PORTES.map(function (k) { return { k: k, input: campoPreco(pp[k], "Preço, " + P.PORTES[k]) }; });
    var aPartir = P.chave("e-apartir", "Mostrar “a partir de” no preço", !!e.a_partir_de);
    var ativo = P.chave("e-ativo", "Aparece no site", e.ativo !== false);
    var j = P.janela({
      titulo: novo ? "Novo adicional" : e.nome,
      corpo: [
        P.campo("Nome", nome),
        P.campo("Detalhe (aparece no site)", detalhe, "Opcional. Ex.: Valor conforme o nível do emaranhado"),
        h("div", { class: "grade-campos grade-campos--2" }, P.campo("Grupo", grupo), P.campo("Para", para)),
        h("div", { class: "grade-campos grade-campos--2" }, P.campo("Minutos a mais", min), P.campo("Preço (R$)", preco)),
        h("div", { class: "secao-janela" },
          h("h3", { text: "Preço por porte (opcional)" }),
          h("p", { class: "dica", text: "Preencha se o valor muda com o porte, como na tosa higiênica. Aí vale o preço do porte, e o porte em branco fica “sob consulta”." }),
          h("div", { class: "grade-campos grade-campos--2" }, porPorte.map(function (x) { return P.campo(P.PORTES[x.k], x.input); }))),
        aPartir,
        ativo,
      ],
      rodape: [
        h("button", { class: "bt bt--linha", type: "button", text: "Cancelar", on: { click: function () { j.fechar(); } } }),
        h("button", { class: "bt", type: "button", text: "Salvar", on: { click: function () {
          if (!nome.value.trim()) { P.aviso("Escreva o nome do adicional.", "erro"); return; }
          var tabela = {};
          porPorte.forEach(function (x) { var v = P.numeroBR(x.input.value); if (v != null) tabela[x.k] = v; });
          P.api.salvarExtra({
            id: e.id, nome: nome.value.trim(), detalhe: detalhe.value.trim(), minutos: parseInt(min.value, 10) || 0,
            preco: P.numeroBR(preco.value), precos_porte: Object.keys(tabela).length ? tabela : null,
            para: para.value || null, grupo: grupo.value, a_partir_de: aPartir.querySelector("input").checked,
            ordem: e.ordem, ativo: ativo.querySelector("input").checked,
          }).then(function () { j.fechar(); P.aviso("Adicional salvo"); carregar(); })
            .catch(P.falhou);
        } } }),
      ],
    });
  }

  function precoDoExtra(e) {
    var pp = e.precos_porte;
    var txt = pp && Object.keys(pp).length ? faixa(Object.keys(pp).map(function (k) { return pp[k]; })) + " (por porte)" : faixa([e.preco]);
    return (e.a_partir_de ? "a partir de " : "") + txt;
  }

  function desenhar() {
    P.limpar(raiz);
    raiz.appendChild(h("div", { class: "pilha" },
      h("p", { class: "dica", text: "Estes preços aparecem no site (na tabela da página inicial e no agendamento) e viram o valor previsto de cada agendamento. As durações definem os horários livres." }),
      h("div", { class: "servicos-lista" }, catalogo.servicos.map(cartaoServico)),
      h("section", { class: "cartao" },
        h("div", { class: "cartao__topo" },
          h("h2", { text: "Adicionais" }),
          h("button", { class: "bt bt--linha bt--pequeno", type: "button", on: { click: function () { editarExtra(null); } } }, P.icone("i-mais"), "Novo adicional")),
        h("div", { class: "tabela-wrap" }, h("table", { class: "tabela" },
          h("thead", null, h("tr", null, h("th", { text: "Adicional" }), h("th", { class: "num", text: "Tempo" }), h("th", { class: "num", text: "Preço" }), h("th", { text: "" }))),
          h("tbody", null, catalogo.extras.map(function (e) {
            var sub = [e.grupo === "tosa" ? "acréscimo de tosa" : "adicional ao banho"];
            if (e.para) sub.push(e.para === "gato" ? "só gato" : "só cachorro");
            if (!e.ativo) sub.push("fora do site");
            return h("tr", { class: "clicavel", on: { click: function () { editarExtra(e); } } },
              h("td", null, e.nome, h("span", { class: "sub", text: sub.join(" · ") })),
              h("td", { class: "num", text: "+" + e.minutos + " min" }),
              h("td", { class: "num", text: precoDoExtra(e) }),
              h("td", { class: "num" }, h("span", { class: "dica", text: "Editar" })));
          })))))));
  }

  function carregar() {
    return P.api.servicosTodos().then(function (c) {
      c.servicos.sort(function (a, b) { return (a.ordem || 0) - (b.ordem || 0) || a.id - b.id; });
      catalogo = c; desenhar();
    }).catch(P.falhou);
  }

  P.secoes.servicos = {
    titulo: "Serviços",
    acoes: function () {
      return h("button", { class: "bt", type: "button", on: { click: function () { editarServico(null); } } }, P.icone("i-mais"), h("span", { text: "Novo serviço" }));
    },
    montar: function (el) { raiz = el; el.appendChild(h("p", { class: "carregando", text: "Carregando…" })); carregar(); },
    mostrar: function () { if (raiz) carregar(); },
  };
})();
