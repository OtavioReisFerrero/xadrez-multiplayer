# Roteiro sugerido para o vídeo (salve o MP4 nesta pasta)

1. **Abertura (30 s)** — nomes da dupla e objetivo do app.
2. **Cadastro e login (1 min)** — criar uma conta nova, sair e entrar de novo.
3. **Single-player (2 min)** — escolher cor e dificuldade, jogar até vencer (dica: nível Fácil),
   mostrar a pontuação aumentando na tela inicial.
4. **Multiplayer (3 min)** — com dois celulares (ou celular + emulador) logados em contas diferentes:
   - jogador A cria uma partida; jogador B entra pela aba "Abertas";
   - mostrar que só quem tem a vez consegue mover e que o lance aparece em tempo real no outro aparelho;
   - mostrar várias partidas simultâneas em "Minhas partidas" com o selo "SUA VEZ";
   - terminar uma partida (xeque-mate ou desistência) e mostrar os +25 pontos.
5. **Ranking (1 min)** — mostrar os 4 acima, o jogador destacado e os 4 abaixo.
6. **Banco de dados (2 min)** — abrir o Console do Firebase: Authentication (usuários),
   Firestore (coleções `users` e `games`, campos de um documento), regras de segurança.
   Usar `SRC/bd/MODELO_DE_DADOS.md` como apoio.
7. **Arquitetura do código (2 min)** — percorrer as pastas `app/`, `components/`, `lib/`
   (ver seção "Arquitetura" do README): telas → serviços → Firebase; IA Minimax em `chessAI.js`;
   transações do Firestore em `gameService.js`.
