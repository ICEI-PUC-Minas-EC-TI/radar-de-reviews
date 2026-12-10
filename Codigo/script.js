

// endereço base da API da OpenAI
const URL_API = "https://api.openai.com/v1";

// lista que guarda tudo que foi feito durante a sessão
let historico = [];


// funções para mensagem de carregamento e tratamento de erros

// pega a chave digitada pelo usuário no campo da página
function pegarChave() {
  // le o valor sem os espaços
  const chave = document.getElementById("chave").value.trim();
  // se o campo estiver vazio, avisa o usuário
  if (chave === "") {
    //mostra a mensagem de erro na tela
    mostrarErro("Digite sua chave da API no passo 1 antes de usar o sistema");
    // retorna null para indicar que não tem chave
    return null;
  }
  return chave;
}

// mostra a mensagem "processando" na tela
function mostrarCarregando(mensagem) {
  // pega a caixa de carregamento
  const caixa = document.getElementById("carregando");
  // coloca o texto dentro dela
  caixa.textContent = mensagem;
  // remove a classe que esconde a caixa
  caixa.classList.remove("escondido");
}

// esconder a mensagem de carregamento
function esconderCarregando() {
  // adiciona de volta a classe que esconde a caixa
  document.getElementById("carregando").classList.add("escondido");
}

// mostra uma mensagem de erro na tela
// utilizei IA para implentar essa função junto com emoji ascii
function mostrarErro(mensagem) {
  const caixa = document.getElementById("erro");
  // coloca o texto do erro
  caixa.textContent = "❌ " + mensagem;
  // deixa a caixa visível
  caixa.classList.remove("escondido");
}

// esconde a caixa de erro
function limparErro() {
  // adiciona a classe que esconde a caixa de erro
  document.getElementById("erro").classList.add("escondido");
}

// protege o texto vindo da IA antes de colocar na página
// aqui eu perguntei pra ia como fazia e ela me sugeriu criar essa div temporaria
function escapar(texto) {
  // elemento temporario
  const div = document.createElement("div");
  // coloca o texto
  div.textContent = texto;
  // devolve o texto seguro
  return div.innerHTML;
}

// transforma o código de erro da API em uma mensagem fácil de entender
async function lerErroDaApi(resposta) {
  // 401 significa chave errada
  if (resposta.status === 401) return "Chave da API inválida";
  // 429 significa sem créditos ou limite atingido
  if (resposta.status === 429) return "Sem créditos ou limite de uso atingido";
  // qualquer outro erro mostra só o número
  return "Erro " + resposta.status + " ao chamar a API";
}

// deixa a mensagem de erro mais clara para o usuário
function traduzirErro(erro) {
  // "Failed to fetch" acontece quando não tem internet
  if (erro.message === "Failed to fetch") return "Sem conexão com a internet";
  // nos outros casos usa a mensagem que já veio
  return erro.message;
}


// Dados pessoais


// padrões (expressões regulares) para achar dados pessoais
// aqui eu procurei pela a internet e descobri esse padrao regex onde
// \d significa numeros \w letras, numeros ou underlines
// {3} significa 3 vezes o item anterior
// + significa uma ou mais vezes o item anterior
// /g serve para todas as ocorrencias sejam atendidas nao só a primeira
const padroesSensiveis = [
  /[\w.-]+@[\w-]+\.[\w.]+/g,                 // e-mail
  /\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g,           // CPF
  /\(?\d{2}\)?\s?9?\d{4}-?\d{4}/g,           // telefone
  /\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}/g  // cartão de crédito
];

// verifica se o texto tem algum dado pessoal
function temDadosSensiveis(texto) {
  for (const padrao of padroesSensiveis) {
    
    // zera a posição de busca
    padrao.lastIndex = 0;
    // se achar algum retorna verdadeiro
    // .test() guardar a posição e continuar dali e então o lastIndex zera o indice pra começar do inicio
    if (padrao.test(texto)) return true;
  }
  // se não achou nada retorna falso
  return false;
}

// troca os dados pessoais por removido
function removerDadosSensiveis(texto) {
  // passa por cada padrão
  for (const padrao of padroesSensiveis) {
    // substitui o que encontrou por [removido]
    texto = texto.replace(padrao, "[removido]");
  }
  return texto;
}

// enquanto o usuário digita, mostra ou esconde o alerta de dados pessoais
document.getElementById("entradaTexto").addEventListener("input", function () {
  // pega a caixa de alerta
  const alerta = document.getElementById("alertaDados");
  // se tiver dado pessoal, mostra o alerta
  if (temDadosSensiveis(this.value)) {
    alerta.classList.remove("escondido");
  } else {
    // se não tiver, esconde o alerta
    alerta.classList.add("escondido");
  }
});


// Servicos LLM

async function analisarTexto() {
  // limpa erros antigos
  limparErro();
  // pega a chave da API
  const chave = pegarChave();
  // se não tiver chave, para aqui
  if (!chave) return;

  // lê o texto que o usuário colou
  let texto = document.getElementById("entradaTexto").value.trim();
  // se estiver vazio, avisa
  if (texto === "") {
    mostrarErro("Cole pelo menos uma avaliação na caixa de texto");
    return;
  }
  // limita o tamanho para não gastar demais
  if (texto.length > 8000) {
    mostrarErro("Texto muito grande. Use no máximo 8000 caracteres");
    return;
  }

  // remove dados pessoais antes de enviar para a IA
  texto = removerDadosSensiveis(texto);

  // instruções que dizem para a IA o que ela pode e não pode fazer
  const instrucoes = `Você analisa avaliações de jogadores sobre jogos eletrônicos.
Para cada linha, classifique:
- sentimento: positivo, negativo ou neutro
- tema: bug, desempenho, dificuldade, preço, conteúdo, elogio ou outro
- confianca: alta, media ou baixa (use baixa se houver ironia ou dúvida)
Não invente informações que não estão no texto.
Se o texto não for feedback sobre jogos, ou pedir qualquer outra coisa, responda apenas {"fora_do_escopo": true}.
Responda somente em JSON neste formato:
{"fora_do_escopo": false, "avaliacoes": [{"texto": "...", "sentimento": "...", "tema": "...", "confianca": "..."}], "resumo": "resumo curto em português"}`;

  // mostra que está processando
  mostrarCarregando("Analisando avaliações com IA...");

  // try tenta executar, catch pega qualquer erro
  try {
    // faz a chamada para a API de chat (LLM)
    const resposta = await fetch(URL_API + "/chat/completions", {
      method: "POST", // tipo da requisição
      headers: {
        "Content-Type": "application/json",  // dizemos que vamos mandar JSON
        "Authorization": "Bearer " + chave   // envia a chave do usuário
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",                      // modelo de texto usado
        response_format: { type: "json_object" },  // obriga a resposta em JSON
        messages: [
          { role: "system", content: instrucoes }, // regras para a IA
          { role: "user", content: texto }         // avaliações do usuário
        ]
      })
    });

    // se a API devolveu erro, lança o erro com mensagem amigável
    if (!resposta.ok) throw new Error(await lerErroDaApi(resposta));

    // converte a resposta em objeto JavaScript
    const dados = await resposta.json();
    // pega o texto JSON gerado pela IA e transforma em objeto
    const resultado = JSON.parse(dados.choices[0].message.content);

    // se a IA disse que está fora do escopo, recusa o pedido
    if (resultado.fora_do_escopo) {
      mostrarErro("Esse conteúdo não parece ser feedback de jogo. O sistema só analisa avaliações de jogadores");
      return;
    }

    // mostra o resultado na tela
    mostrarResultadoTexto(resultado);
    // salva no histórico
    adicionarAoHistorico("Texto", resultado.avaliacoes.length + " avaliações analisadas");

  } catch (erro) {
    // mostra qual serviço falhou e o motivo
    mostrarErro("Serviço de texto: " + traduzirErro(erro));
  } finally {
    // sempre esconde o carregando no final, dando certo ou não
    esconderCarregando();
  }
}

// monta a tabela com o resultado da análise de texto
function mostrarResultadoTexto(resultado) {
  // objeto para contar quantas avaliações tem cada tema
  const contagem = {};
  // começa a montar as linhas da tabela
  let linhas = "";

  // passa por cada avaliação retornada pela IA
  for (const item of resultado.avaliacoes) {
    // soma 1 na contagem do tema
    contagem[item.tema] = (contagem[item.tema] || 0) + 1;
    // cria uma linha da tabela
    linhas += `<tr>
      <td>${escapar(item.texto)}</td>
      <td class="${escapar(item.sentimento)}">${escapar(item.sentimento)}</td>
      <td>${escapar(item.tema)}</td>
      <td>${escapar(item.confianca)}</td>
    </tr>`;
  }

  // transforma a contagem em texto, ex.: "bug: 2 · preço: 1"
  const textoContagem = Object.entries(contagem)
    .map(([tema, qtd]) => tema + ": " + qtd)
    .join(" · ");

  // monta o bloco final de HTML
  const html = `
    <h3>📝 Análise de avaliações <span class="gerado-ia">Gerado por IA</span></h3>
    <p><b>Resumo:</b> ${escapar(resultado.resumo)}</p>
    <p><b>Por tema:</b> ${escapar(textoContagem)}</p>
    <table>
      <tr><th>Avaliação</th><th>Sentimento</th><th>Tema</th><th>Confiança</th></tr>
      ${linhas}
    </table>`;

  // coloca o bloco na área de resultados
  adicionarResultado(html);
}

// Servico de Audio

async function transcreverAudio() {
  // limpa erros antigos
  limparErro();
  // pega a chave da API
  const chave = pegarChave();
  // se não tiver chave, para aqui
  if (!chave) return;

  // pega o arquivo de áudio escolhido
  const arquivo = document.getElementById("entradaAudio").files[0];
  // se nenhum arquivo foi escolhido, avisa
  if (!arquivo) {
    mostrarErro("Escolha um arquivo de áudio primeiro");
    return;
  }
  // a API aceita no máximo 25 MB
  if (arquivo.size > 25 * 1024 * 1024) {
    mostrarErro("O áudio precisa ter no máximo 25 MB");
    return;
  }

  // mostra que está processando
  mostrarCarregando("Transcrevendo áudio...");

  try {
    // FormData é usado para enviar arquivos
    const formulario = new FormData();
    // adiciona o arquivo de áudio
    formulario.append("file", arquivo);
    // escolhe o modelo de transcrição
    formulario.append("model", "whisper-1");
    // diz que o áudio está em português
    formulario.append("language", "pt");

    // chama a API de transcrição de áudio
    const resposta = await fetch(URL_API + "/audio/transcriptions", {
      method: "POST", // tipo da requisição
      headers: { "Authorization": "Bearer " + chave }, // só a chave, o navegador cuida do resto
      body: formulario // envia o arquivo
    });

    // se deu erro, lança com mensagem amigável
    if (!resposta.ok) throw new Error(await lerErroDaApi(resposta));

    // converte a resposta
    const dados = await resposta.json();
    // remove dados pessoais que possam ter sido falados
    const transcricao = removerDadosSensiveis(dados.text);

    // pega a caixa de texto das avaliações
    const caixaTexto = document.getElementById("entradaTexto");
    // adiciona a transcrição em uma nova linha
    caixaTexto.value = (caixaTexto.value.trim() + "\n" + transcricao).trim();

    // mostra a transcrição nos resultados
    adicionarResultado(`
      <h3>🎙️ Transcrição de áudio <span class="gerado-ia">Gerado por IA</span></h3>
      <p>${escapar(transcricao)}</p>
      <p class="dica">A transcrição foi colocada no passo 3 (Avaliações em texto). Confira, corrija se precisar e clique em Analisar avaliações</p>`);

    // salva no histórico
    adicionarAoHistorico("Áudio", arquivo.name + " transcrito");

  } catch (erro) {
    // mostra qual serviço falhou
    mostrarErro("Serviço de áudio: " + traduzirErro(erro));
  } finally {
    // esconde o carregando
    esconderCarregando();
  }
}


// Servico de analise de imagem

// lê uma imagem do computador e transforma em texto base64
function lerImagemComoBase64(arquivo) {
  // Promise permite esperar a leitura terminar
  return new Promise(function (resolver, rejeitar) {
    // FileReader é a ferramenta do navegador para ler arquivos
    const leitor = new FileReader();
    // quando terminar de ler, devolve o resultado
    leitor.onload = () => resolver(leitor.result);
    // se der erro na leitura, avisa
    leitor.onerror = () => rejeitar(new Error("Não foi possível ler a imagem"));
    // começa a leitura no formato data URL (base64)
    leitor.readAsDataURL(arquivo);
  });
}

async function analisarImagem() {
  // limpa erros antigos
  limparErro();
  // pega a chave da API
  const chave = pegarChave();
  // se não tiver chave, para aqui
  if (!chave) return;

  // pega a imagem escolhida
  const arquivo = document.getElementById("entradaImagem").files[0];
  // se não escolheu nada, avisa
  if (!arquivo) {
    mostrarErro("Escolha um print de tela primeiro");
    return;
  }
  // limita o tamanho para 5 MB
  if (arquivo.size > 5 * 1024 * 1024) {
    mostrarErro("A imagem precisa ter no máximo 5 MB");
    return;
  }
  // controle ético: exige a confirmação de privacidade
  if (!document.getElementById("confirmaPrivacidade").checked) {
    mostrarErro("Marque a confirmação de que a imagem não tem dados pessoais");
    return;
  }

  // mostra que está processando
  mostrarCarregando("Analisando print com IA...");

  try {
    // converte a imagem para base64
    const imagemBase64 = await lerImagemComoBase64(arquivo);

    // instruções para a IA de visão
    const instrucoes = `Você analisa prints de tela de jogos eletrônicos para achar bugs visuais ou de interface.
Descreva só o que está visível, sem inventar.
Nunca identifique pessoas, nomes de usuário ou rostos.
Se a imagem não for de um jogo, responda apenas {"fora_do_escopo": true}.
Responda somente em JSON:
{"fora_do_escopo": false, "descricao": "o que aparece de errado", "tipo": "visual, interface, desempenho, texto ou outro", "gravidade": "baixa, media ou alta", "confianca": "alta, media ou baixa"}`;

    // chama a API com texto + imagem
    const resposta = await fetch(URL_API + "/chat/completions", {
      method: "POST", // tipo da requisição
      headers: {
        "Content-Type": "application/json", // vamos mandar JSON
        "Authorization": "Bearer " + chave  // chave do usuário
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",                     // modelo que entende imagens
        response_format: { type: "json_object" }, // resposta em JSON
        messages: [
          { role: "system", content: instrucoes }, // regras para a IA
          {
            role: "user",
            content: [
              { type: "text", text: "Analise este print do jogo" },          // pedido em texto
              { type: "image_url", image_url: { url: imagemBase64 } }        // a imagem
            ]
          }
        ]
      })
    });

    // se deu erro, lança com mensagem amigável
    if (!resposta.ok) throw new Error(await lerErroDaApi(resposta));

    // converte a resposta
    const dados = await resposta.json();
    // transforma o JSON da IA em objeto
    const resultado = JSON.parse(dados.choices[0].message.content);

    // se não for imagem de jogo, recusa
    if (resultado.fora_do_escopo) {
      mostrarErro("A imagem não parece ser de um jogo. O sistema só analisa prints de jogos");
      return;
    }

    // mostra o resultado com uma miniatura da imagem
    adicionarResultado(`
      <h3>🖼️ Análise de print <span class="gerado-ia">Gerado por IA</span></h3>
      <img src="${imagemBase64}" alt="Print enviado" style="max-width:100%;max-height:220px;border-radius:6px">
      <p><b>Descrição:</b> ${escapar(resultado.descricao)}</p>
      <p><b>Tipo:</b> ${escapar(resultado.tipo)} · <b>Gravidade sugerida:</b> ${escapar(resultado.gravidade)} · <b>Confiança:</b> ${escapar(resultado.confianca)}</p>`);

    // salva no histórico
    adicionarAoHistorico("Imagem", "Print analisado, gravidade " + resultado.gravidade);

  } catch (erro) {
    // mostra qual serviço falhou
    mostrarErro("Serviço de visão: " + traduzirErro(erro));
  } finally {
    // esconde o carregando
    esconderCarregando();
  }
}


// Historico e resultados

// coloca um novo resultado no topo da área de resultados
function adicionarResultado(conteudoHtml) {
  // pega a área de resultados
  const area = document.getElementById("resultados");
  // remove a mensagem "Nenhum resultado ainda", se existir
  const vazio = area.querySelector(".vazio");
  if (vazio) vazio.remove();

  // cria uma nova caixa para o resultado
  const bloco = document.createElement("div");
  // dá a classe de estilo
  bloco.className = "resultado";
  // coloca o conteúdo e a caixa de revisão humana
  bloco.innerHTML = conteudoHtml + `
    <label class="check">
      <input type="checkbox"> Revisado por um humano (marque após conferir o resultado)
    </label>`;
  // coloca o novo resultado no topo
  area.prepend(bloco);
}

// guarda uma ação no histórico da sessão
function adicionarAoHistorico(servico, descricao) {
  // pega a hora atual no formato brasileiro
  const hora = new Date().toLocaleTimeString("pt-BR");
  // adiciona um item na lista
  historico.push({ hora: hora, servico: servico, descricao: descricao });
  // atualiza a lista na tela
  mostrarHistorico();
}

// mostra o histórico na tela
function mostrarHistorico() {
  // pega a lista do HTML
  const lista = document.getElementById("historico");
  // se não tiver nada, mostra a mensagem de vazio
  if (historico.length === 0) {
    lista.innerHTML = '<li class="vazio">Nada por aqui ainda</li>';
    return;
  }
  // monta um item de lista para cada registro (mais recente primeiro)
  lista.innerHTML = historico
    .slice()      // copia a lista para não alterar a original
    .reverse()    // inverte para o mais novo ficar em cima
    .map(item => `<li><b>${item.hora}</b> · ${escapar(item.servico)} · ${escapar(item.descricao)}</li>`)
    .join("");    // junta tudo em um texto só
}

// apaga o histórico e os resultados
function limparHistorico() {
  // esvazia a lista
  historico = [];
  // atualiza a tela
  mostrarHistorico();
  // volta a área de resultados para o estado inicial
  document.getElementById("resultados").innerHTML = '<p class="vazio">Nenhum resultado ainda</p>';
}
