# Escopo e Requisitos

---

## Escopo da solução

Aplicação web (somente software) feita em HTML, CSS e JavaScript, que roda no navegador e se comunica diretamente com a API da OpenAI. A entrega é um MVP com três serviços de IA: transcrição de áudio, análise de texto e análise de imagem, além de histórico da sessão e revisão humana.

---

## Fora do escopo

* Coleta automática de avaliações da Steam, do Discord ou de outras plataformas.
* Contas de usuário, login e banco de dados.
* Histórico salvo entre sessões (o histórico some ao recarregar a página).
* Análise de prints que não sejam de bugs dentro do jogo.
* Servidor próprio para guardar a chave da API.

---

## Requisitos funcionais

| ID | Requisito | Prioridade | Observações |
| --- | --- | --- | --- |
| RF-001 | Permitir que o usuário informe a própria chave da API da OpenAI em um campo da página | Alta | A chave não fica no código |
| RF-002 | Transcrever um arquivo de áudio enviado pelo usuário | Alta | `whisper-1`, até 25 MB |
| RF-003 | Colocar a transcrição na caixa de avaliações para ser analisada | Média | Integra os serviços de voz e texto |
| RF-004 | Classificar cada avaliação (uma por linha) por sentimento, tema e confiança | Alta | `gpt-4o-mini`, resposta em JSON |
| RF-005 | Gerar um resumo geral das avaliações analisadas | Média | |
| RF-006 | Descrever o bug presente em um print do jogo, com tipo e gravidade sugerida | Alta | `gpt-4o-mini` com visão, PNG, JPEG ou WebP até 5 MB |
| RF-007 | Detectar e remover e-mail, CPF, telefone e cartão do texto antes do envio | Alta | Mostra um alerta enquanto o usuário digita |
| RF-008 | Exigir confirmação de que o print não tem dados pessoais antes de enviá-lo | Alta | |
| RF-009 | Mostrar cada resultado com o selo "Gerado por IA" e uma caixa "Revisado por um humano" | Alta | |
| RF-010 | Manter um histórico das análises da sessão, com opção de limpar | Média | Só na memória |
| RF-011 | Recusar textos que não sejam feedback sobre jogos | Média | Resposta `fora_do_escopo` |

---

## Requisitos não funcionais

| ID | Requisito | Prioridade | Observações |
| --- | --- | --- | --- |
| RNF-001 | A chave da API não pode ser versionada nem fixada no código | Alta | `openaikey.txt` está no `.gitignore` |
| RNF-002 | Funcionar em navegadores modernos sem instalação de dependências | Alta | JavaScript puro |
| RNF-003 | Mostrar mensagens de erro compreensíveis (chave inválida, sem créditos, falha de rede) | Média | |
| RNF-004 | Evitar a execução de código vindo da resposta da IA | Alta | Função `escapar()` contra XSS |
| RNF-005 | Limitar o tamanho das entradas para controlar o custo | Média | Texto até 8000 caracteres |
| RNF-006 | Interface clara, com aviso fixo de uso de IA no topo da página | Média | |

---

## Requisitos físicos e ambientais

Não se aplica: o projeto não envolve hardware.

---

## Restrições

* Depende da API paga da OpenAI e de uma chave com créditos.
* Precisa de conexão com a internet.
* Por rodar só no navegador, a chave é enviada direto do navegador do usuário para a OpenAI.
* Prazo de um semestre e desenvolvimento individual.

---

## Critérios de sucesso

* Os três serviços funcionam com uma chave real: o áudio é transcrito, as avaliações são classificadas e o print gera uma descrição de bug.
* Dados pessoais de teste (e-mail, CPF, telefone) são substituídos por `[removido]` antes do envio.
* Todo resultado aparece com selo de IA, nível de confiança e caixa de revisão humana.
* Nos testes com avaliações fictícias, as avaliações irônicas recebem confiança baixa ou são sinalizadas para revisão.
