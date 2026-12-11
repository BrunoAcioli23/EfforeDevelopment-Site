/*
  ============================================================
  DADOS DO PETSHOP — edite aqui e o site inteiro se atualiza.
  ============================================================
  Tudo que aparece como contato, horário, endereço e galeria
  vem deste arquivo. Não precisa mexer no HTML.
*/
window.PATYNHAS = {
  nome: "Patynhas Pet Mel Groomer",

  // Só números, com 55 + DDD. Ex.: "5511987654321".
  // Enquanto estiver vazio, os botões de WhatsApp levam para a seção de contato.
  whatsapp: "5519990277322",

  // Como o telefone aparece escrito no site.
  telefoneExibicao: "(19) 99027-7322",

  // Usuário do Instagram, sem o @. Deixe "" para esconder.
  instagram: "patynhaspetmel",

  endereco: {
    rua: "Rua Leonardo da Vinci, 1148, sala 3",
    bairro: "Jardim Bela Vista",
    cidade: "Campinas",
    uf: "SP",
    cep: "", // quando souber, ex.: "13000-000" (ajuda o mapa e o Google)
  },

  /*
    Banco de dados (Supabase). Veja o passo a passo no README.
    Com isto preenchido, a página de agendar mostra os horários livres de
    verdade, o agendamento fica confirmado na hora e aparece no painel.
    Enquanto estiver vazio, o agendamento continua sendo pelo WhatsApp e o
    painel (admin/) abre em modo demonstração.
    A chave pública ("anon public") pode ficar aqui: o banco é protegido
    pelas regras de segurança do arquivo supabase/schema.sql.
  */
  supabase: {
    url: "https://zozuiwvknrduexpavtvn.supabase.co",
    chavePublica: "sb_publishable_Fu6DJhhmyntkj0n-pCeCgg_Xmf2a8Ya", // Publishable key (pode ficar no site)
  },

  /*
    TABELA DE PREÇOS: aparece na página inicial (Serviços e valores) e no
    agendamento, que calcula o valor estimado pelo porte e pela pelagem.
    Mudou um preço? Troque o número aqui e pronto, o site inteiro se atualiza.

    COM O BANCO (Supabase) CONFIGURADO, os preços passam a vir do painel
    (Painel > Serviços) e os números daqui deixam de valer. Os textos
    continuam vindo daqui: "inclusos", o Clubinho e a lista do que a tosa
    higiênica inclui.

    Campos opcionais em cada item:
      detalhe:   texto pequeno embaixo do nome
      para:      "cachorro" ou "gato" (sem isso, vale para os dois)
      portes:    portes em que o preço vale; nos outros aparece "sob consulta"
      clubinho:  preço para quem é do Clubinho
      aPartirDe: true para mostrar "a partir de"
  */
  precos: {
    inclusos: "Todos os banhos incluem limpeza de ouvidos, corte de unhas e higienização bucal com espuma específica.",

    // Banho por porte (pequeno, médio, grande) e pelagem (curto, médio, longo)
    banho: {
      pequeno: { curto: 75, medio: 85, longo: 100 },
      medio:   { curto: 95, medio: 115, longo: 130 },
      grande:  { curto: 130, medio: 150, longo: 200 },
    },

    especiais: [
      { nome: "Banho de gato", preco: 100, para: "gato" },
      { nome: "Spitz Alemão + tosa higiênica", detalhe: "Banho especial para Spitz (Lulu da Pomerânia)", preco: 90, para: "cachorro", portes: ["pequeno"] },
    ],

    tosas: [
      { nome: "Banho e tosa comercial", preco: 184, para: "cachorro" },
      { nome: "Tosa na máquina", detalhe: "Porte pequeno", preco: 145, clubinho: 70, portes: ["pequeno"] },
      { nome: "Tosa na tesoura", detalhe: "Acabamento feito à mão", preco: 170, clubinho: 70, portes: ["pequeno", "medio", "grande"] },
      { nome: "Hand stripping", detalhe: "Remoção manual do pelo morto, para raças de pelo duro", preco: 250, para: "cachorro" },
      { nome: "Trimming", detalhe: "Golden Retriever", preco: 420, para: "cachorro", portes: ["grande"] },
    ],

    // Acréscimos de tosa ao banho (preco pode ser um número ou um valor por porte)
    acrescimosTosa: [
      {
        nome: "Tosa higiênica",
        inclui: [
          "Tosa na região da barriga, ânus, genitais e almofadinhas plantares",
          "Aparo dos pelos entre os olhos e franjinha (quando solicitado)",
          "Arredondamento da base das patinhas",
          "Acabamento das pontas das orelhas de Yorkshire (quando o tutor preferir)",
        ],
        preco: { pequeno: 25, medio: 30, grande: 30 },
        para: "cachorro",
      },
      { nome: "Harmonização facial", detalhe: "Aparar o chanel, arredondar a cabeça e o rostinho", preco: 15, para: "cachorro" },
    ],

    // Acréscimos ao valor do banho
    adicionais: [
      { nome: "Hidratação / cronograma", detalhe: "Manutenção ou recuperação da pelagem", preco: 30 },
      { nome: "Cromoterapia no banho", preco: 10 },
      { nome: "Desembolo de nós", detalhe: "Valor conforme o nível do emaranhado", preco: 20, aPartirDe: true },
    ],

    clubinho: {
      /*
        destaque: selinho no cartão (ex.: "Mais escolhido"). Deixe "" para não mostrar.
        porPorte: preço de cada porte (pelo curto). Sem isso, aparece só o "a partir de".
        comparar: quanto o mesmo pacote sairia avulso, pela tabela acima
          (banhos: quantos banhos; adicionais: todos estes; umDe: o mais barato destes).
          O site mostra "No avulso, a partir de R$ ..." riscado. Apague para esconder.
      */
      // Faixa em destaque acima dos planos. Deixe "" para esconder.
      promocao: "Inauguração: cromoterapia grátis nos banhos dos planos fechados no dia da inauguração",
      // Último dia em que a faixa aparece (ano-mês-dia). No dia seguinte ela some sozinha.
      promocaoAte: "2026-12-12",
      // Observação embaixo dos planos.
      nota: "Valores para pelo curto. Pelo médio ou longo: consulte o valor no WhatsApp.",
      planos: [
        { nome: "Quinzenal", resumo: "Banho a cada 15 dias", destaque: "",
          inclui: ["2 banhos (1 a cada 15 dias)", "1 tosa higiênica ou 1 hidratação"], preco: 150, aPartirDe: true,
          comparar: { banhos: 2, umDe: ["Tosa higiênica", "Hidratação / cronograma"] } },
        { nome: "Quinzenal Plus", resumo: "Banho a cada 15 dias", destaque: "",
          inclui: ["2 banhos (1 a cada 15 dias)", "1 tosa higiênica", "1 hidratação"], preco: 185, aPartirDe: true,
          porPorte: { pequeno: 185, medio: 225, grande: 290 },
          comparar: { banhos: 2, adicionais: ["Tosa higiênica", "Hidratação / cronograma"] } },
        { nome: "Essencial", resumo: "Banho a cada 10 dias", destaque: "Mais escolhido",
          inclui: ["3 banhos (1 a cada 10 dias)", "1 tosa higiênica"], preco: 230, aPartirDe: true,
          porPorte: { pequeno: 230, medio: 285, grande: 380 },
          comparar: { banhos: 3, adicionais: ["Tosa higiênica"] } },
        { nome: "Mensal", resumo: "Banho toda semana", destaque: "",
          inclui: ["4 banhos (1 por semana)", "1 tosa higiênica", "1 hidratação"], preco: 320, aPartirDe: true,
          comparar: { banhos: 4, adicionais: ["Tosa higiênica", "Hidratação / cronograma"] } },
      ],
      regras: [
        "Pagamento no primeiro banho ou até o dia 10 de cada mês. Após essa data, é cobrada multa de R$ 25,00.",
        "Dia e horário fixos na semana.",
        "As faltas devem ser comunicadas com, no mínimo, 24 horas de antecedência. Caso contrário, o banho é considerado realizado.",
        "A retirada de nós é cobrada à parte.",
        "Pacote de uso individual e intransferível.",
        "Validade dos planos: 30 dias a partir do primeiro banho.",
      ],
    },
  },

  // Mensagem que já vem escrita quando a pessoa toca em "Agendar pelo WhatsApp".
  mensagemPadrao: "Olá, Patynhas Pet Mel! Gostaria de agendar um horário para o meu pet.",

  /*
    Horários de atendimento. dia: 0 = domingo, 1 = segunda ... 6 = sábado.
    Para dias fechados, não coloque o dia na lista.
    Use o formato 24h: "08:00", "18:30".
  */
  horarios: [
    { dia: 1, abre: "08:00", fecha: "17:00" },
    { dia: 2, abre: "08:00", fecha: "17:00" },
    { dia: 3, abre: "08:00", fecha: "17:00" },
    { dia: 4, abre: "08:00", fecha: "17:00" },
    { dia: 5, abre: "08:00", fecha: "17:00" },
    { dia: 6, abre: "08:00", fecha: "13:00" },
  ],

  /*
    GALERIA: fotos dos pets atendidos (aparecem penduradas no varal).
    Coloque as fotos em assets/galeria/ e liste aqui, na ordem que quiser.

    Foto simples:
      { arquivo: "assets/galeria/thor.jpg", nome: "Thor", servico: "tosa na tesoura" },

    Antes e depois (ao ampliar, dá para arrastar e comparar):
      { antes: "assets/galeria/mel-antes.jpg", depois: "assets/galeria/mel-depois.jpg", nome: "Mel", servico: "hidratação" },

    Opcional: formato: "deitada" para foto na horizontal (o site também percebe
    sozinho) e descricao: "..." para descrever a foto a quem usa leitor de tela.
    Enquanto a lista estiver vazia, aparecem molduras de exemplo no lugar.
  */
  galeria: [
    { arquivo: "assets/galeria/yorkshire-1.jpg", nome: "Thor",
      descricao: "Yorkshire de pelo preto, branco e caramelo, de língua de fora na mesa de tosa" },
    { arquivo: "assets/galeria/poodle-2.jpg", nome: "Nina", formato: "deitada",
      descricao: "Poodle branco tosado, de perfil, com lacinho rosa na orelha" },
    { arquivo: "assets/galeria/lulu-da-pomerania.jpg", nome: "Floquinho", formato: "deitada",
      descricao: "Lulu da Pomerânia branco, sentado e de pelo bem fofo depois do banho" },
    { arquivo: "assets/galeria/gato-siames.jpg", nome: "Mia", formato: "deitada",
      descricao: "Gato siamês de olhos azuis em pé na mesa, depois do banho" },
    { arquivo: "assets/galeria/shih-tzu.jpg", nome: "Bob", formato: "deitada",
      descricao: "Shih-tzu branco e caramelo tosado, sorrindo de língua de fora" },
    { arquivo: "assets/galeria/yorkshire-2.jpg", nome: "Pipoca",
      descricao: "Yorkshire caramelo com colar de pompons cor-de-rosa" },
    { arquivo: "assets/galeria/lhasa.jpg", nome: "Paçoca", formato: "deitada",
      descricao: "Cachorro de pelo creme tosado, sentado e sorrindo" },
    { arquivo: "assets/galeria/poodle-1.jpg", nome: "Nina", formato: "deitada",
      descricao: "Poodle branco tosado, de frente, com lacinho vermelho" },
  ],

  /*
    NOSSO ESPAÇO: fotos do interior do petshop.
    Coloque as fotos em assets/espaco/ e liste aqui.
    A PRIMEIRA foto aparece grande, em destaque.
      { arquivo: "assets/espaco/recepcao.jpg", legenda: "Recepção" },
      { arquivo: "assets/espaco/banho.jpg", legenda: "Área de banho" },
    Enquanto a lista estiver vazia, aparecem quadros de exemplo com o nome
    de cada ambiente, para servir de guia na hora de fotografar.
  */
  espaco: [],
};
