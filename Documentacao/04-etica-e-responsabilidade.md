# Ética e Responsabilidade

Princípio do projeto: **a IA sugere, a equipe decide.**

| Frente | Risco | Cuidado no MVP |
| --- | --- | --- |
| Privacidade | Jogadores podem incluir e-mail, CPF ou telefone nas avaliações e nos prints | Remoção automática de dados pessoais no texto, confirmação de privacidade antes de enviar um print e histórico guardado só na memória da página |
| Vieses | Ironia, gírias e outros idiomas podem enganar o modelo | Cada resultado mostra o nível de confiança e a instrução pede confiança baixa quando houver ironia ou dúvida |
| Alucinação | A IA pode inventar problemas que não existem | Resposta em formato JSON fixo, recusa de conteúdo fora do escopo e selo "Gerado por IA" em todos os resultados |
| Supervisão | A equipe pode confiar demais na sugestão da IA | Aviso fixo no topo da página e caixa "Revisado por um humano" em cada resultado |
| Segurança | Chave da API exposta ou código malicioso vindo da resposta | Chave digitada pelo usuário e fora do repositório; respostas escapadas antes de ir para a página |

## Caso real observado nos testes

Ao enviar um print da página de avaliações da Steam (que não é um bug de jogo), o serviço de visão inventou um problema de "layout sobrecarregado" com confiança alta. Esse caso mostrou o risco de alucinação e levou a duas decisões: limitar o serviço a prints de bugs dentro do jogo e reforçar que nenhum resultado deve ser usado sem revisão humana.
