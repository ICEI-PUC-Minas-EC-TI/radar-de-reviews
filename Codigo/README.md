# Código do Projeto

Aplicação web do Radar de Avaliações, feita em HTML, CSS e JavaScript puro. Não há etapa de compilação nem dependências para instalar.

## Arquivos

* **`index.html`** — Estrutura da página: chave da API, áudio, texto, print de bug, resultados e histórico.
* **`script.js`** — Chamadas à API da OpenAI, remoção de dados pessoais, tratamento de erros e histórico da sessão.
* **`style.css`** — Estilo visual inspirado na Steam.

## Serviços de IA utilizados

| Serviço | Modelo | Endpoint |
| --- | --- | --- |
| Voz | `whisper-1` | `/v1/audio/transcriptions` |
| Texto | `gpt-4o-mini` | `/v1/chat/completions` |
| Visão | `gpt-4o-mini` com imagem | `/v1/chat/completions` |

## Como executar

1. Abra esta pasta com um servidor local (por exemplo, a extensão Live Server do VS Code).
2. Acesse a página no navegador.
3. Cole a sua chave da API da OpenAI no passo 1.

Versão publicada: https://radar-de-avaliacoes-mvp.netlify.app

## Chave da API

A chave **não** é versionada nem fica no código: o usuário a digita na página. Se guardar a chave em um arquivo local (`openaikey.txt`), ele já está no `.gitignore`.

## Limites

* Texto: até 8000 caracteres, uma avaliação por linha.
* Áudio: até 25 MB.
* Imagem: PNG, JPEG ou WebP, até 5 MB.
