# Uso de IA no Desenvolvimento e Testes

## Partes mais complexas em que utilizei IA para apoio

**No JavaScript (`script.js`)**

| Parte | Complexa do código |
|---|---|
| Envio do áudio com `FormData` | Envio de arquivo é diferente de enviar JSON e o navegador monta o cabeçalho sozinho |
| `lerImagemComoBase64` com `FileReader` e `new Promise` | Criar a própria Promise e transformar um arquivo em base64 é um passo além de só usar `await` com `fetch` |
| Mensagem com texto + imagem para a visão (`content` com `image_url`) | Formato específico da API para modelos que entendem imagens |
| `response_format: { type: "json_object" }` e `JSON.parse` da resposta | Obrigar a IA a responder num formato JSON definido no prompt e converter a resposta em objeto |
| Padrões de dados pessoais em `padroesSensiveis` | Regex com quantificadores (`{3}`), partes opcionais (`?`) e caracteres escapados (`\.`, `\(`) |
| `padrao.lastIndex = 0` | Detalhe do comportamento das regex com `g` que causa bugs difíceis de achar |
| `escapar()` para evitar código malicioso vindo da IA | Envolve segurança (XSS) ao usar `innerHTML` |
| `Object.entries().map().join()` e `.slice().reverse()` no histórico | Encadeamento de métodos de array no lugar de laços `for` |

**Na interface (`index.html` e `style.css`)**

Criação do CSS.

| Parte | Complexa do código |
|---|---|
| Aviso de IA fixo no topo (`position: sticky`) | Posicionamento em CSS |
| Resultados montados com template string e `innerHTML` + `prepend` | Forma diferente da que eu usava (`createElement` + `textContent`) e exige o cuidado com o `escapar()` |

## Testes que fiz com uma chave real da API

- **Áudio:** enviei um áudio e a transcrição funcionou. A transcrição trocou palavras ("dei no clipe" em vez de "deu clip"), o que mostra a importância de revisar antes de analisar
- **Interface:** não ficou claro para onde ia a transcrição, então mudei a mensagem e indiquei o passo 3 e o botão que deve ser clicado
- **Visão:** enviei um print de reviews da Steam. A IA deveria recusar por não ser um print de jogo, mas inventou um problema de "layout sobrecarregado" com confiança alta. Como isso gera comportamento de alucinação e decidi manter o escopo do serviço só para prints de bugs dentro do jogo.
- **Texto:** preparei 10 avaliações fictícias com temas e estilos diferentes, incluindo ironia, para testar a classificação
