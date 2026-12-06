# Projeto de banco de dados — Cloud Firestore

O Firestore é um banco NoSQL orientado a documentos. O projeto usa **2 coleções**:

```
Firestore
├── users/{uid}          ← 1 documento por usuário (id = uid do Firebase Auth)
└── games/{gameId}       ← 1 documento por partida multiplayer (id automático)
```

## Coleção `users`

| Campo       | Tipo      | Descrição                                          |
|-------------|-----------|----------------------------------------------------|
| `name`      | string    | Nome de jogador (exibido no ranking e nas partidas)|
| `email`     | string    | E-mail usado no login                              |
| `score`     | number    | Pontuação total (usada no ranking)                 |
| `wins`      | number    | Total de vitórias (todos os jogos)                 |
| `losses`    | number    | Total de derrotas                                  |
| `draws`     | number    | Total de empates                                   |
| `createdAt` | timestamp | Data de cadastro                                   |

A senha **não** é armazenada no Firestore: ela fica no **Firebase Authentication**.

### Pontuação

| Evento                                   | Pontos |
|------------------------------------------|--------|
| Vitória contra o computador — Fácil      | +10    |
| Vitória contra o computador — Médio      | +20    |
| Vitória contra o computador — Difícil    | +35    |
| Vitória contra outro jogador (multiplayer)| +25   |
| Quiz (acertar mais perguntas que a CPU)  | +15    |
| Jogo da Velha — Fácil / Normal           | +5 / +15 |
| Batalha Naval                            | +25    |
| Memória (mais pares que a CPU)           | +15    |
| Campo Minado — Fácil / Médio / Difícil   | +10 / +20 / +35 |
| Empate / derrota                         | 0      |

## Coleção `games`

| Campo          | Tipo           | Descrição                                                         |
|----------------|----------------|-------------------------------------------------------------------|
| `whiteId`      | string         | uid de quem criou a partida (joga de brancas)                     |
| `whiteName`    | string         | Nome do jogador das brancas                                       |
| `blackId`      | string \| null | uid de quem entrou na partida (pretas)                            |
| `blackName`    | string \| null | Nome do jogador das pretas                                        |
| `players`      | array<string>  | uids dos participantes (consulta `array-contains`)                |
| `status`       | string         | `waiting` → `active` → `finished` (ou `cancelled`)                |
| `fen`          | string         | Posição atual do tabuleiro (notação FEN)                          |
| `turn`         | string         | `w` ou `b` — de quem é a vez                                      |
| `moves`        | array<string>  | Histórico de lances (notação SAN, ex.: `e4`, `Nf3`)               |
| `lastMove`     | map            | `{ from, to }` do último lance (destaque no tabuleiro)            |
| `result`       | string \| null | `white`, `black` ou `draw`                                        |
| `endReason`    | string \| null | `checkmate`, `resign`, `stalemate` ou `draw`                      |
| `winnerId`     | string \| null | uid do vencedor                                                   |
| `statsApplied` | map            | `{ <uid>: true }` — evita contabilizar o resultado duas vezes     |
| `createdAt`    | timestamp      | Criação                                                           |
| `updatedAt`    | timestamp      | Última alteração (ordenação das listas)                           |

### Relacionamentos

```
users (1) ──< games.whiteId
users (1) ──< games.blackId
```

Um usuário pode participar de **N partidas** ao mesmo tempo.

## Consultas utilizadas

| Tela      | Consulta                                                          |
|-----------|-------------------------------------------------------------------|
| Ranking   | `users` ordenado por `score desc`                                 |
| Lobby     | `games where status == 'waiting'` (partidas abertas)              |
| Lobby     | `games where players array-contains <uid>` (minhas partidas)      |
| Partida   | `onSnapshot(games/{id})` — sincronização em tempo real            |

Nenhuma consulta exige índice composto (a ordenação das partidas é feita no app),
por isso `firestore.indexes.json` está vazio.

## Arquivos desta pasta

| Arquivo                  | Conteúdo                                                    |
|--------------------------|-------------------------------------------------------------|
| `MODELO_DE_DADOS.md`     | Este documento                                              |
| `firestore.rules`        | Regras de segurança (cole em Firestore → Regras)            |
| `firestore.indexes.json` | Índices do Firestore                                        |
| `exemplo-documentos.json`| Exemplo de um documento de cada coleção                     |
| `seed-ranking.mjs`       | Script que cria 13 jogadores de exemplo para o ranking      |
| `export/`                | Exportação do Firestore (Console → Importar/Exportar)       |
