# 🎮 Arcade Games — Xadrez multiplayer + 5 jogos single-player com Firebase

**Integrantes da dupla:**

| Nome completo                  | Usuário no GitHub            | E-mail                    |
|--------------------------------|------------------------------|---------------------------|
| NOME COMPLETO DO ESTUDANTE 1   | [@usuario1](https://github.com/usuario1) | estudante1@email.com |
| NOME COMPLETO DO ESTUDANTE 2   | [@usuario2](https://github.com/usuario2) | estudante2@email.com |

**Professor:** NOME DO PROFESSOR

### QR Code para abrir no Expo Go

<!-- Substitua PRESENTATION/qrcode.png pela imagem gerada pelo `eas update` (veja a seção "Publicando no Expo Go"). -->
<img src="PRESENTATION/qrcode.png" alt="QR Code Expo Go" width="220" />

---

## Descrição do projeto

Aplicativo mobile de jogos desenvolvido com **React Native (Expo)** e **Firebase**. O usuário cria
uma conta e faz login; em seguida a **tela principal é um console no estilo de emulador**, onde ele
escolhe qual jogo quer jogar. Ele pode:

1. **Jogar contra o computador (single-player)** em três níveis de dificuldade. A cada vitória o
   jogador **ganha pontos** (Fácil +10, Médio +20, Difícil +35).
2. **Jogar contra outros usuários (multiplayer, pontuação extra)**: o jogador cria partidas ou entra
   em partidas abertas por outros usuários e pode ter **N partidas simultâneas**. Em cada partida os
   jogadores **esperam a vez do outro**; o tabuleiro é sincronizado em tempo real pelo Firestore e a
   lista "Minhas partidas" indica em quais é a sua vez. Vitória no multiplayer vale +25 pontos.
3. **Escolher outros jogos no console** (tela principal no estilo de **emulador retrô**, com
   controles ◀ ▶, START e botão A, além de "cartuchos" tocáveis). Todos são single-player contra o
   computador e **dão pontos a cada vitória**:

   | Jogo | Como vencer o computador | Pontos |
   |------|--------------------------|--------|
   | ❓ Quiz | 10 perguntas; você e a CPU respondem cada uma. Acertar mais que a CPU (que acerta ~60%) | +15 |
   | ⭕ Jogo da Velha | Fazer 3 em linha antes da CPU (Fácil / Normal) | +5 / +15 |
   | 🚢 Batalha Naval | Afundar os 4 navios da CPU antes dela afundar os seus (IA "caçar e mirar") | +25 |
   | 🧠 Memória | Formar mais pares que a CPU, que tem memória imperfeita | +15 |
   | 💣 Campo Minado | Abrir todas as casas sem minas (Fácil / Médio / Difícil) | +10 / +20 / +35 |

4. **Consultar o ranking**, que mostra 9 jogadores: os **4 com pontuação imediatamente superior**,
   o **jogador autenticado** (destacado) e os **4 com pontuação imediatamente inferior**, com
   posição, nome e pontuação. Se o jogador estiver no topo ou no fim da lista, a janela é deslocada
   para continuar exibindo 9 jogadores.

Todas as regras do xadrez são respeitadas (roque, en passant, promoção, xeque, xeque-mate,
afogamento, empate por repetição/material insuficiente/50 lances). A promoção é automática para dama.

### Telas

| Tela | Arquivo | Função |
|------|---------|--------|
| Autenticação | `SRC/app/login.js` | Login com e-mail e senha (Firebase Auth) |
| Cadastro | `SRC/app/register.js` | Nome de jogador, e-mail e senha (apenas os campos necessários) |
| Esqueci minha senha | `SRC/app/forgot.js` | Envia e-mail de redefinição de senha (Firebase Auth) |
| Console (tela principal) | `SRC/app/index.js` | Emulador para escolher o jogo, pontos do jogador, ranking e sair |
| Jogo single-player | `SRC/app/single.js` | Partida contra a IA, escolha de cor e dificuldade |
| Lobby multiplayer | `SRC/app/lobby.js` | Criar partida, entrar em partida aberta, listar minhas N partidas |
| Partida multiplayer | `SRC/app/match/[id].js` | Tabuleiro em tempo real, turnos, desistência |
| Ranking | `SRC/app/ranking.js` | 4 acima + jogador atual + 4 abaixo |
| Quiz | `SRC/app/games/quiz.js` | Perguntas contra a CPU |
| Jogo da Velha | `SRC/app/games/velha.js` | X contra O |
| Batalha Naval | `SRC/app/games/naval.js` | Frotas 8x8 contra a CPU |
| Memória | `SRC/app/games/memoria.js` | Pares contra a CPU |
| Campo Minado | `SRC/app/games/minado.js` | 3 tamanhos de campo |

## Ferramentas e tecnologias

- **React Native 0.88** + **Expo SDK 58** (execução no **Expo Go**)
- **Expo Router** — navegação baseada em arquivos e rotas protegidas por autenticação
- **Firebase Authentication** — cadastro e login com e-mail/senha (sessão persistida com AsyncStorage)
- **Cloud Firestore** — persistência remota de usuários, pontuações e partidas; `onSnapshot` para
  tempo real e **transações** para garantir a vez correta e evitar jogadas simultâneas
- **chess.js** — geração e validação de lances e detecção de fim de jogo
- **IA própria** — algoritmo **Minimax com poda alfa-beta**, avaliação por material e tabelas de posição

## Arquitetura do código-fonte

```
SRC/
├── app/                     # Telas (Expo Router: cada arquivo é uma rota)
│   ├── _layout.js           # Provider de autenticação + pilha de navegação protegida
│   ├── login.js             # Autenticação
│   ├── register.js          # Cadastro
│   ├── forgot.js            # Esqueci minha senha
│   ├── index.js             # Console estilo emulador (tela principal)
│   ├── single.js            # Jogo contra o computador
│   ├── lobby.js             # Lobby multiplayer
│   ├── match/[id].js        # Partida multiplayer
│   ├── ranking.js           # Ranking
│   └── games/               # Jogos single-player
│       ├── quiz.js · velha.js · naval.js · memoria.js · minado.js
├── components/              # Componentes visuais reutilizáveis
│   ├── ChessBoard.js        # Tabuleiro interativo (seleção, lances legais, xeque, último lance)
│   ├── ui.js                # Botão, campo de texto, card e paleta de cores
│   ├── authStyles.js        # Estilos das telas de login e cadastro
│   └── arcade.js            # Tema retrô: placar, botões, seletor de nível, faixa de resultado
├── lib/                     # Regras de negócio e acesso a dados
│   ├── firebase.js          # Inicialização do Firebase (Auth + Firestore)
│   ├── firebaseConfig.json  # Credenciais do projeto Firebase
│   ├── AuthContext.js       # Contexto React com usuário logado e perfil em tempo real
│   ├── userService.js       # Cadastro, login, pontuação e consulta do ranking
│   ├── gameService.js       # Partidas multiplayer (criar, entrar, jogar, desistir, placar)
│   ├── chessAI.js           # IA (Minimax + alfa-beta)
│   ├── games.js             # Catálogo de jogos da Central
│   ├── quizQuestions.js     # Banco de 40 perguntas do Quiz
│   ├── useGameResult.js     # Hook que grava vitória/derrota/empate e pontos uma única vez
│   └── errors.js            # Mensagens de erro em português
└── bd/                      # Projeto do banco de dados (modelo, regras, exportação)
```

Camadas: **telas (`app/`)** → usam **componentes (`components/`)** e **serviços (`lib/`)** → que
acessam o **Firebase**. As telas não falam diretamente com o Firestore; toda leitura/escrita passa
pelos serviços `userService` e `gameService`.

O modelo de dados está descrito em [`SRC/bd/MODELO_DE_DADOS.md`](SRC/bd/MODELO_DE_DADOS.md).

## Como executar

### 1. Configurar o Firebase

1. Crie um projeto em <https://console.firebase.google.com>.
2. **Authentication → Método de login →** habilite **E-mail/senha**.
3. **Firestore Database →** crie o banco e, na aba **Regras**, cole o conteúdo de `SRC/bd/firestore.rules`.
4. **Configurações do projeto → Seus apps →** adicione um app **Web** e copie os valores de
   `firebaseConfig` para `SRC/lib/firebaseConfig.json`.

### 2. Rodar o app

```bash
cd SRC
npm install
npx expo start
```

Leia o QR Code exibido no terminal com o app **Expo Go** (Android/iOS).

### 3. (Opcional) Popular o ranking com jogadores de exemplo

```bash
cd SRC
npm run seed
```

Cria 13 contas de exemplo (senha `xadrez123`) com pontuações variadas.

### Publicando no Expo Go (QR Code do README)

```bash
cd SRC
npx eas-cli@latest login
npx eas-cli@latest update:configure
npx eas-cli@latest update --branch main --message "Entrega final"
```

O comando exibe o link do update no site da Expo; lá há o QR Code para abrir no Expo Go.
Salve a imagem como `PRESENTATION/qrcode.png`.

## Apresentação

O vídeo de demonstração (MP4) está na pasta [`PRESENTATION`](PRESENTATION).
