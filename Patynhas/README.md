# Site Patynhas Pet Mel Groomer

Site do petshop, página de agendamento e painel da loja. Abra `index.html` no navegador para ver o site e `admin/index.html` para o painel.

## Onde editar

| O quê                                                                                     | Arquivo                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WhatsApp, Instagram, endereço, horários, fotos da galeria                                | `js/config.js`                                                                                                                                                                                                                 |
| **Preços** (banho por porte e pelagem, tosas, adicionais)                           | Sem banco: `js/config.js`, em `precos`. **Com o banco configurado: Painel > Serviços** (aí os números do `config.js` deixam de valer). Aparecem na página inicial e no agendamento, que calcula o valor estimado |
| Textos da tabela (o que o banho inclui, Clubinho e regras, o que a tosa higiênica inclui) | `js/config.js`, em `precos`, com ou sem banco                                                                                                                                                                                |
| Textos (serviços, passos, dúvidas)                                                       | `index.html`                                                                                                                                                                                                                   |
| Cores e fontes                                                                             | topo de `css/styles.css` (`:root`)                                                                                                                                                                                           |
| Animações (bolhas, borboleta, fitas, trilha de patinhas)                                 | `js/animacoes.js` e o fim de `css/styles.css`                                                                                                                                                                                |

Quem ativa "reduzir movimento" no celular ou no computador vê o site completo, sem animações.

- **Galeria (pets atendidos):** coloque as fotos em `assets/galeria/` e liste em `galeria` no `config.js`. Aceita foto simples ou par de **antes e depois** (ao ampliar, dá para arrastar e comparar). Fotos em pé ficam melhores.
- **Nosso espaço (interior):** a seção está **escondida** (comentada no `index.html`) até termos fotos. Para mostrar: coloque as fotos em `assets/espaco/`, liste em `espaco` no `config.js` e apague as duas linhas de comentário em volta da seção no `index.html`. A primeira foto aparece grande, em destaque.
- Enquanto as listas estiverem vazias, o site mostra molduras de exemplo. Antes de publicar, coloque as fotos de verdade.
- **Tamanho das fotos:** foto de celular costuma ter 3 a 8 MB e deixa o site lento. Reduza para uns 1200 px no lado maior antes de colocar (dá para fazer em sites como squoosh.app). Se o nome do arquivo estiver errado, o console do navegador avisa qual foto não foi encontrada.
- **Mapa:** aparece sozinho quando o endereço em `config.js` deixa de ser o de exemplo.
- **Página de agendamento (`agendar.html`):** passo a passo em 4 etapas (pet, serviço, dia, confirmar). Funciona de dois jeitos:
  - **Sem banco de dados:** no fim, abre o WhatsApp com a mensagem pronta. Dias e períodos vêm dos horários em `config.js`.
  - **Com o banco (Supabase) configurado:** mostra só os horários livres de verdade e o agendamento fica confirmado na hora, aparecendo no painel. Para testar esse modo antes de configurar, abra `agendar.html?demo`.

## Painel da loja (`admin/`)

Abra `admin/index.html` (no site publicado: `seusite.com.br/admin/`). Ali você:

- vê a **agenda** do dia e da semana, marca atendimentos como concluído, faltou ou cancelado, anota o valor cobrado e manda lembrete pelo WhatsApp;
- faz **agendamentos** para quem ligou ou mandou mensagem (inclusive encaixes fora da grade);
- consulta **clientes e pets**, com histórico de visitas;
- vê o **resumo por período**: faturamento, atendimentos, ticket médio, faltas, serviços mais feitos, dias mais movimentados;
- define os **horários de atendimento** (com pausa para almoço) e **folgas e feriados**;
- ajusta **serviços**, com duração e preço por porte, e os cuidados extras;
- muda as **regras da agenda**: de quanto em quanto tempo oferecer horários, antecedência mínima, quantos dias à frente e quantos pets ao mesmo tempo.

Enquanto o banco não estiver configurado, o painel abre em **modo demonstração**, com dados de exemplo salvos só no seu navegador. Dá para mexer à vontade e usar "Restaurar exemplos" para voltar ao começo.

## Configurar o banco de dados (Supabase, plano gratuito)

Faça uma vez só, uns 15 minutos:

1. Crie uma conta em [https://supabase.com](https://supabase.com) e clique em **New project**. Escolha a região **South America (São Paulo)** e guarde a senha do banco.
2. No projeto, abra **SQL Editor**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**. Isso cria as tabelas, as regras de segurança e os serviços iniciais, já com os preços da tabela da loja (as durações são estimativas).
3. Em **Authentication > Users**, clique em **Add user > Create new user** e crie seu login (e-mail e senha) para o painel.
4. Volte ao **SQL Editor** e rode, trocando pelo seu e-mail:
   ```sql
   insert into public.administradores (user_id)
   select id from auth.users where email = 'seu-email@exemplo.com';
   ```
5. Em **Authentication > Sign In / Providers**, desligue **Allow new users to sign up**. Assim ninguém mais consegue criar conta.
   Em **Authentication > URL Configuration**, coloque em **Site URL** o endereço `https://patynhaspetmel.com.br`.
6. Em **Project Settings > API**, copie a **Project URL** e a chave **anon public** e cole em `js/config.js`:
   ```js
   supabase: {
     url: "https://seu-projeto.supabase.co",
     chavePublica: "eyJhbGciOi...",
   },
   ```
7. Publique o site de novo. Pronto: entre no painel com seu e-mail e senha, confira os horários e, em **Serviços**, ajuste a **duração** de cada serviço (ela define quantos horários cabem no dia). A partir daqui, os preços se mudam no painel.

Sobre segurança: a chave "anon public" foi feita para ficar no site. Quem visita só consegue ver serviços e horários livres e criar um agendamento num horário vago. Clientes, telefones e agendamentos só aparecem para quem está na tabela `administradores`. **Nunca** coloque no site a chave `service_role`.

Proteções do agendamento pelo site:

- no máximo 3 agendamentos futuros por telefone;
- no máximo 15 agendamentos pelo site por hora, somando todo mundo (contra quem tenta lotar a agenda com números inventados). Dá para mudar em **Painel > Ajustes**; pelo painel não há limite;
- quem agenda pelo site não consegue alterar os dados de um pet já cadastrado, mesmo sabendo o telefone do dono: o site só completa o que estiver em branco.

**Atualizou o site e já tinha o banco configurado?** Rode o `supabase/schema.sql` de novo no SQL Editor. Ele não apaga nada: só acrescenta o que falta e atualiza as funções.

O painel avisa na hora quando chega agendamento novo pelo site, enquanto estiver aberto.

## Para o futuro: loja

O banco foi organizado para crescer. A loja (produtos, estoque e vendas, com pagamento por Pix ou cartão via Mercado Pago) entra como novas tabelas no mesmo Supabase e uma nova seção no painel, sem mexer no que já existe.

## Como publicar (Cloudflare Pages, grátis)

O site fica em `https://patynhaspetmel.com.br`. A Cloudflare Pages publica direto do GitHub: a cada `git push`, o site se atualiza sozinho em um ou dois minutos.

**Primeira vez:**

1. Crie uma conta em [https://dash.cloudflare.com](https://dash.cloudflare.com) (plano Free).
2. Vá em **Workers & Pages > Create > Pages > Connect to Git**, autorize o GitHub e escolha o repositório `EfforeDevelopment-Site`.
3. Na configuração:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** deixe vazio
   - **Build output directory:** `/`
   - **Root directory (advanced):** `Patynhas`
4. **Save and Deploy.** O site ganha um endereço provisório `algo.pages.dev`. Confira se tudo abre.
5. Opcional: em **Settings > Builds > Build watch paths**, coloque `Patynhas/*` em "Include". Assim, mudanças no resto do repositório não republicam o petshop.

**Ligar o domínio `patynhaspetmel.com.br`:**

1. Registre o domínio no [https://registro.br](https://registro.br) (se ainda não registrou).
2. Na Cloudflare, **Add a domain**, digite `patynhaspetmel.com.br` e escolha o plano Free. Ela mostra dois *nameservers* (ex.: `xxx.ns.cloudflare.com`).
3. No registro.br, em **DNS > Alterar servidores DNS**, troque pelos dois da Cloudflare. Pode levar de alguns minutos a algumas horas.
4. No projeto do Pages, **Custom domains > Set up a custom domain**: adicione `patynhaspetmel.com.br` e depois `www.patynhaspetmel.com.br`.
5. Para quem digitar `www` cair no endereço sem `www`: em **Rules > Redirect Rules**, use o modelo "Redirect from WWW to root".

O arquivo `_headers` vai junto e liga as proteções do navegador: bloqueia scripts de fora, impede que o site seja aberto dentro de outro site e esconde o painel do Google. **Não ligue o "Web Analytics" automático da Cloudflare:** ele injeta um script de fora que essas proteções bloqueiam. Se quiser estatísticas, libere `https://static.cloudflareinsights.com` no `script-src` e `https://cloudflareinsights.com` no `connect-src` do `_headers`.

As tags de compartilhamento (`og:image`, `og:url`, `canonical`), o `robots.txt` e o `sitemap.xml` já usam `https://patynhaspetmel.com.br`. Se o domínio mudar, troque nesses lugares.

**Depois de publicado:** cadastre o site no Google Search Console (envie o `sitemap.xml`) e no perfil da loja no Google (Google Meu Negócio).
