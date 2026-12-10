# Contexto, Problema e Justificativa

---

## Contexto

Estúdios independentes de jogos dependem do feedback dos jogadores para corrigir bugs e decidir o que melhorar. Esse feedback chega por vários canais ao mesmo tempo: avaliações na Steam, formulários de playtest, mensagens de voz no Discord e prints de tela enviados pela comunidade.

---

## Problema

A equipe de um estúdio indie é pequena e recebe mais feedback do que consegue ler. Como ele chega em três formatos diferentes (texto, voz e imagem), não existe um lugar único para organizá-lo. Com isso, bugs importantes e reclamações repetidas passam despercebidos.

---

## Objetivos

### Objetivo geral

Desenvolver uma aplicação web que use três serviços de IA para fazer a triagem inicial do feedback de jogadores em texto, voz e imagem, mantendo a decisão final com a equipe.

### Objetivos específicos

* Classificar avaliações em texto por sentimento, tema e nível de confiança, com um resumo geral.
* Transcrever feedback falado e encaminhar o texto para a mesma análise.
* Descrever bugs a partir de prints do jogo, com tipo e gravidade sugerida.
* Proteger a privacidade dos jogadores removendo dados pessoais antes do envio à IA.
* Deixar claro o que foi gerado por IA e exigir revisão humana de cada resultado.

---

## Justificativa

A triagem manual de feedback consome horas que uma equipe pequena poderia usar no desenvolvimento do jogo. A IA consegue agrupar e resumir esse material rapidamente, mas pode errar com ironia, gírias ou imagens fora de contexto. Por isso o projeto combina a velocidade da IA com cuidados éticos e revisão humana. Academicamente, o projeto aplica a integração de três tipos diferentes de serviço de IA (LLM, reconhecimento de fala e visão) em uma única aplicação.

---

## Público-alvo

* Pequenos estúdios e desenvolvedores independentes de jogos.
* Gestores de comunidade e equipes de QA que recebem feedback dos jogadores.
