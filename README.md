# Radar de Avaliações - Análise de feedback de jogadores com IA em texto, voz e imagem

Aplicação web que ajuda pequenos estúdios de jogos a organizar o feedback dos jogadores usando três serviços de IA da OpenAI: texto, voz e visão.

## Informações gerais

* **Disciplina:** TI II
* **Ano/Semestre:** 2026/2

## Alunos integrantes da equipe

* Enzo Ferreira Peixoto

## Professores responsáveis

* Sandro Jerônimo de Almeida

## Resumo

O Radar de Avaliações é um MVP web que recebe o feedback de jogadores em três formatos (avaliações em texto, áudios e prints de bugs) e usa três serviços de IA para organizá-lo. O texto é classificado por sentimento e tema, o áudio é transcrito e enviado para a mesma análise, e a imagem tem o bug descrito com uma gravidade sugerida.

A ferramenta não substitui a equipe. Todo resultado recebe o selo "Gerado por IA", mostra o nível de confiança e tem uma caixa de revisão humana. Dados pessoais são removidos antes do envio e a chave da API é digitada pelo próprio usuário, sem ficar no código.

## Problema

Um estúdio indie recebe feedback toda semana em lugares e formatos diferentes: avaliações na Steam e em formulários de playtest, mensagens de voz no Discord e prints de bugs enviados pelos jogadores. A equipe é pequena e não tem tempo de ler, ouvir e olhar tudo, então bugs e reclamações importantes passam despercebidos.

## Solução proposta

Uma aplicação web (software, sem hardware) que reúne os três formatos de feedback em uma única página e usa IA para fazer a triagem inicial:

* **Voz:** o áudio do jogador é transcrito e o texto vai para a caixa de avaliações.
* **Texto:** cada avaliação recebe sentimento, tema, um resumo e o nível de confiança.
* **Imagem:** o print do jogo é descrito, com o tipo de bug e uma gravidade sugerida.

Os resultados ficam em um histórico da sessão e a decisão final é sempre de uma pessoa da equipe.

## Arquitetura da solução

Toda a aplicação roda no navegador, sem servidor próprio. A página chama a API da OpenAI diretamente com a chave que o usuário digita.

```
Áudio (.ogg, .mp3...) ──> whisper-1 ──> transcrição ──┐
                                                       ├──> gpt-4o-mini (texto) ──> sentimento, tema, resumo, confiança
Avaliações em texto ──> remoção de dados pessoais ─────┘
Print do jogo ──> confirmação de privacidade ──> gpt-4o-mini (visão) ──> descrição do bug e gravidade sugerida

Todos os resultados ──> selo "Gerado por IA" + caixa "Revisado por um humano" ──> histórico da sessão (só na memória)
```

* **`index.html`:** estrutura da página em 4 passos (chave, áudio, texto e print) mais resultados e histórico.
* **`script.js`:** chamadas à API, remoção de dados pessoais com expressões regulares, tratamento de erros e histórico.
* **`style.css`:** identidade visual inspirada na Steam.

## Tecnologias utilizadas

* **Hardware:** não se aplica.
* **Linguagens:** HTML, CSS e JavaScript.
* **Frameworks/Bibliotecas:** nenhuma; JavaScript puro com `fetch`, `FormData` e `FileReader`.
* **Serviços de IA:** OpenAI `gpt-4o-mini` (texto e visão) e `whisper-1` (áudio).
* **Ferramentas:** Git, GitHub, VS Code, Netlify (publicação).

## Instruções de utilização

### Versão publicada

Acesse **https://radar-de-avaliacoes-mvp.netlify.app** e siga os passos da página.

### Execução local

1. Baixe o repositório e abra a pasta [`Codigo`](Codigo) com um servidor local (por exemplo, a extensão Live Server do VS Code).
2. Acesse a página no navegador.
3. No passo 1, cole a sua chave da API da OpenAI. Ela fica só na página e não é salva no código.
4. Use os passos 2, 3 e 4 para enviar um áudio, colar avaliações (uma por linha) ou enviar um print de bug.

### Testes

A pasta [`Divulgacao/demo`](Divulgacao/demo) tem um conjunto de avaliações e um print de bug usados na demonstração. Os testes feitos com a API estão descritos em [`Documentacao/03-uso-de-ia-e-testes.md`](Documentacao/03-uso-de-ia-e-testes.md).

## Estrutura do repositório

* **`/Codigo`** — Código da aplicação web (HTML, CSS e JavaScript).
* **`/Documentacao`** — Contexto e problema, escopo e requisitos, uso de IA e testes, ética e responsabilidade.
* **`/Artefatos`** — IS Canvas do projeto.
* **`/Divulgacao`** — Apresentação, capturas de tela do MVP e material da demonstração.
